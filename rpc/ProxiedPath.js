define("dojox/rpc/ProxiedPath", ["dojo", "dojox", "dojox/rpc/Service"], function(dojo, dojox) {

dojox.rpc.envelopeRegistry.register(
	"PROXIED-PATH",function(str){return str == "PROXIED-PATH"},{
		serialize:function(smd, method, data){
			var i;
			var target = dojox.rpc.getTarget(smd, method);
			// Each argument is one path segment, so encode it as one
			// before the whole target is handed to the proxy. Without
			// this, a value like "../../admin" leaves the service
			// target path once the proxy resolves the url parameter.
			// "." and ".." cannot be encoded into a safe segment:
			// URL normalization treats "%2e%2e" as ".." too, so
			// reject those two values instead.
			var segment = function(value){
				if(value == "." || value == ".."){
					throw new Error("Invalid path segment: " + value);
				}
				return encodeURIComponent(value);
			};
			if(dojo.isArray(data)){
				for(i = 0; i < data.length;i++){
					target += '/' + (data[i] == null ? "" : segment(data[i]));
				}
			}else{
				for(i in data){
					target += '/' + segment(i) + '/' + segment(data[i]);
				}
			}
			return {
				data:'',
				target: (method.proxyUrl || smd.proxyUrl) + "?url=" + encodeURIComponent(target)
			};
		},
		deserialize:function(results){
			return results;
		}
	}
);

});
