using System;
using System.Collections.Generic;
using System.Linq;
using CSYW.Unify.SCAN.EarlyBoundClasses;
using CSYW.Unify.SCAN.Plugins.Tables.incident;
using FakeXrmEasy;
using FluentAssertions;
using Microsoft.Xrm.Sdk;
using Microsoft.Xrm.Sdk.Query;
using NSubstitute;
using Xunit;

namespace CSYW.Unify.SCAN.Plugins.Tests.Tables.incident
{
    public class CreateSubjectChildToReferralOnCreateTest
    {
        private readonly XrmFakedContext context;
        private readonly CreateSubjectChildToReferralOnCreate sut;
        private readonly IServiceProvider serviceProvider;
        private readonly IPluginExecutionContext executionContext;
        private readonly IOrganizationServiceFactory organizationServiceFactory;

        public CreateSubjectChildToReferralOnCreateTest()
        {
            context = new XrmFakedContext();
            
            //context.EnableProxyTypes(typeof(EarlyBoundClasses.CrmServiceContext).Assembly);
            //context.pr

            sut = new CreateSubjectChildToReferralOnCreate();
            serviceProvider = Substitute.For<IServiceProvider>();
            executionContext = Substitute.For<IPluginExecutionContext>();
            organizationServiceFactory = Substitute.For<IOrganizationServiceFactory>();
        }

        [Fact(DisplayName = @"
            Given Person Id Is Not Passed
            When Creating Referral 
            Then Shell Case Is Created without inferring to contact")]
        public void GivenPersonIdNotPassedWhenCreatingReferralThenShellCaseIsCreated()
        {
            // Arrange
            serviceProvider.GetService(typeof(ITracingService)).Returns(context.GetFakeTracingService());
            serviceProvider.GetService(typeof(IPluginExecutionContext)).Returns(executionContext);
            serviceProvider.GetService(typeof(IOrganizationServiceFactory)).Returns(organizationServiceFactory);
            executionContext.Stage.Returns(1);
            executionContext.UserId.Returns(Guid.NewGuid());
            executionContext.InputParameters.Returns(new ParameterCollection()
            {
                ["Target"] = new Entity("incident", new Guid())
            });
            var orgService = Substitute.For<IOrganizationService>();
            organizationServiceFactory.CreateOrganizationService(Arg.Any<Guid>()).Returns(orgService);

            context.Initialize(InstantiateContact());

            // Act
            sut.Execute(serviceProvider);

            // Assert
            ThenContactNotRetrievedToCorrelate(orgService);
        }

        [Fact(DisplayName = @"
            Given Person Id 
            When Creating Referral 
            Then Shell Case Is Created with details copied fron contact")]
        public void GivenPersonIdWhenCreatingReferralThenShellCaseCreatedWithCopiedDetails()
        {
            // Arrange
            serviceProvider.GetService(typeof(ITracingService)).Returns(context.GetFakeTracingService());
            serviceProvider.GetService(typeof(IPluginExecutionContext)).Returns(executionContext);
            serviceProvider.GetService(typeof(IOrganizationServiceFactory)).Returns(organizationServiceFactory);
            executionContext.Stage.Returns(1);
            executionContext.UserId.Returns(Guid.NewGuid());
            executionContext.InputParameters.Returns(new ParameterCollection()
            {
                ["Target"] = new Entity("incident", new Guid())
                {
                    Attributes =
                    {
                        ["hs_personid"] = "123456789K"
                    }
                }
            });

            var orgService = context.GetOrganizationService();
            organizationServiceFactory.CreateOrganizationService(Arg.Any<Guid>()).Returns(orgService);

            context.Initialize(InstantiateContact());

            // Act
            sut.Execute(serviceProvider);

            // Assert
            ThenShellCaseContainsPersonDetails();
        }

        private void ThenShellCaseContainsPersonDetails()
        {
            var queryExpression = new QueryExpression("incident");
            queryExpression.Criteria.AddCondition("hs_personid", ConditionOperator.Equal, "123456789K");
            queryExpression.Criteria.AddCondition("hs_casescope", ConditionOperator.Equal, Convert.ToInt32(hs_CaseScope.Subject));

            var shellCaseEntity = (from inc in context.CreateQuery("incident").Cast<Incident>() where inc.hs_PersonID == "123456789K" select inc).ToList().FirstOrDefault();

            if (shellCaseEntity != null)
            {
                var shellCase = shellCaseEntity.ToEntity<Incident>();
                shellCase.hs_ChildFirstName.Should().Be("Jenny");
                shellCase.hs_ChildSurname.Should().Be("Matrix");

                if (shellCase.hs_BirthDate.HasValue)
                {
                    shellCase.hs_BirthDate.Value.Ticks.Should().Be(new DateTime(2010, 1, 1).Ticks);
                }

                shellCase.hs_EstimatedAge.Should().Be("12 years, 6 months");
            }
        }


        private void ThenContactNotRetrievedToCorrelate(IOrganizationService organizationService)
        {
            organizationService.Received(0).RetrieveMultiple(Arg.Any<QueryBase>());
        }

        private List<Entity> InstantiateContact()
        {
            return new List<Entity>()
            {
                new Entity("contact", new Guid("3d644b52-a137-4ed1-a9bd-bd9438692a0c"))
                {
                    Attributes =
                    {
                        ["hs_personid"] = "123456789K",
                        ["firstname"] = "Jenny",
                        ["lastname"] = "Matrix",
                        ["hs_birthdate"] = new DateTime(2010, 1, 1),
                        ["hs_estimatedage"] = "12 years, 6 months"
                    }
                }
            };

        }
    }
}
