using Microsoft.Xrm.Sdk;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.Serialization.Json;
using System.Text;

namespace CSYW.Unify.SCAN.Plugins.Extensions
{
    public static class EntityExtensions
    {
        private const string ActivityIdKey = "activityid";
        private const string CreatedOnKey = "createdon";
        private const string UpdatedOnKey = "updatedon";

        public static T Clone<T>(this T entity) where T : Entity
        {
            var clone = new Entity(entity.LogicalName);

            foreach (var attr in entity.Attributes)
            {
                if (attr.Key.ToLower() == entity.LogicalName.ToLower() + "id" || 
                    attr.Key.ToLower() == ActivityIdKey || 
                    attr.Key.ToLower() == CreatedOnKey ||
                    attr.Key.ToLower() == UpdatedOnKey)
                {
                    continue;
                }

                clone[attr.Key] = attr.Value;
            }

            return clone.ToEntity<T>();
        }

        /// <summary>
		/// Deserializes the specified json object. Returns list of objetcs
		/// </summary>
		/// <typeparam name="T"></typeparam>
		/// <param name="jsonObject">The json object.</param>
		/// <returns> List<T></returns>
		public static List<T> Deserialize<T>(string jsonObject)
        {
            DataContractJsonSerializer serializer = new DataContractJsonSerializer(typeof(T[]));
            using (var memoryStream = new MemoryStream(Encoding.UTF8.GetBytes(jsonObject)))
            {
                var dataContract = (T[])serializer.ReadObject(memoryStream);
                return dataContract.ToList();
            }
        }
    }
}
