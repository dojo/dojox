dojo.provide("dojox.rpc.tests.Service");
dojo.require("dojo.io.script");
dojo.require("dojox.rpc.Service");
dojo.require("dojox.rpc.ProxiedPath");
dojo.require("dojox.rpc.JsonRPC");
dojo.require("dojox.rpc.Rest");
dojo.require("dojox.rpc.Client");
//this is a copy of our smd in js form, so we can just share it easily
//dojo.require("dojox.rpc.tests.resources.testSmd");

dojox.rpc.tests.service = new dojox.rpc.Service(dojo.moduleUrl("dojox.rpc.tests.resources", "test.smd"));

doh.register("dojox.rpc.tests.echo",
	[
		{
			name: "#1 POST,URL,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}
				//test when given named params
				var td = this.svc.postEcho({message: this.name,foo:2});
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#2 POST,URL,Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;

			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postEcho(this.name,2);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#3 GET,URL,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getEcho({message: this.name});
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		
		{
			name: "#3.1 REST PUT,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				res = this.name + Math.random();
				//test when given named params
				var td = this.svc.restStore.put({location: "res"},res);
				td.addCallback(this, function(result){
					var td = this.svc.restStore({location: "res"});
					td.addCallback(this, function(result){
						if (result==res){
							d.callback(true);
						}else{
							d.errback(new Error("Unexpected Return Value: ", result));
						}
					});
						
				});

				return d;
			}
		},
		{
			name: "#3.2 REST POST,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}
				var newRes = this.name + Math.random();
				res += newRes;
				//test when given named params
				var td = this.svc.restStore.post({location: "res"},newRes);
				td.addCallback(this, function(result){
					var td = this.svc.restStore({location: "res"});
					td.addCallback(this, function(result){
						if (result==res){
							d.callback(true);
						}else{
							d.errback(new Error("Unexpected Return Value: ", result));
						}
					});
						
				});

				return d;
			}
		},
		{
			name: "#3.3 REST DELETE,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.restStore['delete']({location: "res"});
				td.addCallback(this, function(result){
					var td = this.svc.restStore({location: "res"});
					td.addCallback(this, function(result){
						if (result=="deleted"){
							d.callback(true);
						}else{
							d.errback(new Error("Unexpected Return Value: ", result));
						}
					});
						
				});

				return d;
			}
		},
		{
			name: "#3.4 GET,URL,Named Parameters, Returning Json",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getEchoJson({message:'{"foo":"bar"}'});
				td.addCallback(this, function(result){
					if (result.foo=='bar'){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#3.5 GET,PATH,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getPathEcho({path: "pathname"});
				td.addCallback(this, function(result){
					if (result=="/path/pathname"){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},

		{
			name: "#4.1 GET,URL,Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getEcho(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#4.2 Namespaced GET,URL,Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.namespace.getEcho(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},

		{
			name: "#5 POST,URL,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonEcho({message: this.name});
				td.addCallback(this, function(result){
					if (result && result.message && result.message==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},

		{
			name: "#6 POST,JSON,Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonEcho(this.name);
				td.addCallback(this, function(result){
					if (result && result[0] && result[0]==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#7 JSONP,URL,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.jsonpEcho({message: this.name});
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#8 JSONP,URL, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.jsonpEcho(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#9 POST,JSON-RPC-1.0,Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc10Echo(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#10 POST,JSON-RPC-1.0,Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc10EchoNamed(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#11 POST,JSON-RPC 2.0, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc12Echo(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#12 POST,JSON-RPC 2.0, Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc12Echo({message: this.name});
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		}
	/*
		,{
			name: "#13 GET,JSON-RPC 2.0, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getJsonRpc12Echo(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		{
			name: "#14 GET,JSON-RPC 2.0, Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.getJsonRpc12EchoNamed({message: this.name});
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		},
		,{
			name: "#15 JSONP,JSON-RPC 2.0, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.jsonpJsonRpc12Echo(this.name);
				td.addCallback(this, function(result){
					if (result==this.name){
						d.callback(true);
					}else{
						d.errback(new Error("Unexpected Return Value: ", result));
					}
				});

				return d;
			}
		}
		*/
	]
);

doh.register("dojox.rpc.tests.jsonRpcForcedError", [
		{
			name: "POST,JSON-RPC 1.0, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc10ForcedError(this.name);

				td.addErrback(this, function(error){
					d.callback(true);
				});

				return d;
			}
		},
		{
			name: "POST,JSON-RPC 2.0, Ordered Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc12ForcedError(this.name);

				td.addErrback(this, function(error){
					d.callback(true);
				});

				return d;
			}
		},
		{
			name: "POST,JSON-RPC 2.0, Named Parameters",
			timeout: 4000,
			setUp: function(){
				//this.svc = new dojox.rpc.Service(dojox.rpc.tests.resources.testSmd);
				this.svc = dojox.rpc.tests.service;
			},
			runTest: function(){
				var d = new doh.Deferred();

				if (window.location.protocol=="file:") {
					var err= new Error("This Test requires a webserver and will fail intentionally if loaded from file://");
					d.errback(err);
					return d;
				}

				//test when given named params
				var td = this.svc.postJsonRpc12ForcedError({message: this.name});

				td.addErrback(this, function(error){
					d.callback(true);
				});

				return d;
			}
		}
]);

doh.register("dojox.rpc.tests.serviceNames",
	[
		function rejectsPrototypeNames(t){
			var names = ["__proto__.dojoxRpcMarker", "constructor.prototype.dojoxRpcMarker", "a.__proto__.dojoxRpcMarker"];
			try{
				for(var i = 0; i < names.length; i++){
					var services = {};
					services[names[i]] = { transport: "POST", envelope: "URL", target: "x", parameters: [] };
					t.assertError(Error, dojox.rpc, "Service", [{ serviceUrl: "x", services: services }]);
					t.f("dojoxRpcMarker" in {});
					t.f("dojoxRpcMarker" in dojox.rpc.Service.prototype);
				}
			}finally{
				delete Object.prototype.dojoxRpcMarker;
				delete dojox.rpc.Service.prototype.dojoxRpcMarker;
			}
		},
		function allowsNamespacedNames(t){
			var svc = new dojox.rpc.Service({ services: {
				"ns.method": { transport: "POST", envelope: "URL", target: "x", parameters: [] }
			}});
			t.is("function", typeof svc.ns.method);
		}
]);

doh.register("dojox.rpc.tests.pathEnvelope",
[
	function pathArgumentsStayInTarget(t){
		var svc = new dojox.rpc.Service({
			target: "https://example.test/app/api",
			envelope: "PATH",
			transport: "GET",
			services: { getItem: { parameters: [{name: "id", optional: true}] } }
		});
		var method = svc._smd.services.getItem;
		t.is("https://example.test/app/api/item-1",
			svc._getRequest(method, ["item-1"]).target);
		t.is("https://example.test/app/api/..%2F..%2Fadmin%2Fusers",
			svc._getRequest(method, ["../../admin/users"]).target);
		t.is("https://example.test/app/api/id/..%2F..%2Fadmin",
			svc._getRequest(method, [{id: "../../admin"}]).target);
		t.is("https://example.test/app/api/5%3Fdebug%3D1%23x",
			svc._getRequest(method, ["5?debug=1#x"]).target);
		var threw = false;
		try{
			svc._getRequest(method, [".."]);
		}catch(e){
			threw = true;
		}
		t.t(threw);
	},
	function proxiedPathArgumentsStayInTarget(t){
		var svc = new dojox.rpc.Service({
			target: "https://example.test/app/api",
			envelope: "PROXIED-PATH",
			transport: "GET",
			services: { getItem: {
				proxyUrl: "https://example.test/proxy.php",
				parameters: [{name: "id", optional: true}]
			} }
		});
		var target = svc._getRequest(svc._smd.services.getItem,
			["../../admin/users"]).target;
		t.t(target.indexOf("..%252F..%252Fadmin%252Fusers") != -1);
		t.is(-1, target.indexOf("/../"));
	}
]);
