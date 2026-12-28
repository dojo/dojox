dojo.provide("dojox.rpc.tests.Rest");
dojo.require("dojox.rpc.Rest");
dojo.require("dojox.rpc.JsonRest");
dojo.require("dojox.data.JsonRestStore");

doh.register("dojox.rpc.tests.Rest",
	[
		{
			name: "Request URL for a plain id",
			runTest: function(t){
				var service = dojox.rpc.Rest("/items/", true);
				t.is("/items/5", service._getRequest("5").url);
				t.is("/items/5", service._getRequest(5).url);
				t.is("/items/", service._getRequest(null).url);
			}
		},
		{
			name: "Request URL keeps sub-paths, query strings and dots within names",
			runTest: function(t){
				var service = dojox.rpc.Rest("/items/", true);
				t.is("/items/a/b", service._getRequest("a/b").url);
				t.is("/items/5?admin=1", service._getRequest("5?admin=1").url);
				t.is("/items/?a=1", service._getRequest({a: 1}).url);
				t.is("/items/file.name", service._getRequest("file.name").url);
				t.is("/items/..a/b..", service._getRequest("..a/b..").url);
				t.is("/items/....//x", service._getRequest("....//x").url);
				t.is("/items/a%2fb", service._getRequest("a%2fb").url);
				t.is("/items/?a=../x#y", service._getRequest("?a=../x#y").url);
				t.is("/items/[?(@.p='../x')]", service._getRequest("[?(@.p='../x')]").url);
			}
		},
		{
			name: "Request URL rejects ids that leave the service path",
			runTest: function(t){
				var service = dojox.rpc.Rest("/items/", true);
				var ids = ["..", ".", "../../admin/users", "a/../../b", "a/..", "./a", "a/./b", "..\\admin",
					"a\\..\\b", "%2e%2e/admin", "a/%2E%2e/b", "..%2fx", "%2e%2e%2fx", "..%5cx", "..%2Fx", "a%2f..%5Cx"];
				for(var i = 0; i < ids.length; i++){
					var threw = false;
					try{
						service._getRequest(ids[i]);
					}catch(e){
						threw = true;
					}
					t.t(threw);
				}
			}
		},
		{
			name: "Request URL rejects ids containing a fragment",
			runTest: function(t){
				var service = dojox.rpc.Rest("/items/", true);
				var ids = ["5#x", "#x", "a/b#c"];
				for(var i = 0; i < ids.length; i++){
					var threw = false;
					try{
						service._getRequest(ids[i]);
					}catch(e){
						threw = true;
					}
					t.t(threw);
				}
			}
		},
		{
			name: "put, post and delete reject ids that leave the service path",
			runTest: function(t){
				var service = dojox.rpc.Rest("/items/", true);
				var requested = [];
				var xhr = dojo.xhr;
				dojo.xhr = function(method, args){
					requested.push(method + " " + args.url);
					return new dojo.Deferred();
				};
				try{
					var methods = ["put", "post", "delete"];
					for(var i = 0; i < methods.length; i++){
						var threw = false;
						try{
							service[methods[i]]("../../admin/users", "{}");
						}catch(e){
							threw = true;
						}
						t.t(threw);
						service[methods[i]]("5", "{}");
					}
				}finally{
					dojo.xhr = xhr;
				}
				t.is(["PUT /items/5", "POST /items/5", "DELETE /items/5"], requested);
			}
		},
		{
			name: "JsonRestStore sends a query string unchanged and rejects an identity that leaves the target",
			runTest: function(t){
				var store = new dojox.data.JsonRestStore({target: "/items/"});
				var requested = [];
				var xhrGet = dojo.xhrGet;
				dojo.xhrGet = function(args){
					requested.push(args.url);
					var d = new dojo.Deferred();
					d.ioArgs = {};
					d.callback([]);
					return d;
				};
				var threw = false;
				try{
					store.fetch({query: "?name=a&type=b"});
					store.fetch({query: "[?(@.name='a/b')]"});
					store.fetchItemByIdentity({identity: "5"});
					try{
						store.fetchItemByIdentity({identity: "../../admin/users"});
					}catch(e){
						threw = true;
					}
				}finally{
					dojo.xhrGet = xhrGet;
				}
				t.t(threw);
				t.is(["/items/?name=a&type=b", "/items/[?(@.name='a/b')]", "/items/5"], requested);
			}
		}
	]
);
