/**
 * Encapsulates the default behaviour of a D365 Model-Driven App Form.
 */
namespace Unify.SCAN
{
    abstract class ModelDrivenAppForm {
        abstract OnLoad(executionContext: Xrm.Events.EventContext): void;

        abstract OnSave(executionContext: Xrm.Events.EventContext): void;
    }
}
