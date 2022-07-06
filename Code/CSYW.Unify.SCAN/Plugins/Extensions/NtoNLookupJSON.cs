using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.Text;
using System.Threading.Tasks;

namespace CSYW.Unify.SCAN.Plugins.Extensions
{
    [DataContract]
    public class NtoNLookupJSON
    {
        [DataMember]
        public string _etn { get; set; }
        [DataMember]
        public string _id { get; set; }
        [DataMember]
        public string _name { get; set; }
    }
}
