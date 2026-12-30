dojo.provide("dojox.data.tests.stores.parseHtml");
dojo.require("dojox.data.HtmlStore");
dojo.require("dojox.data.HtmlTableStore");
dojo.require("dojox.data.OpenSearchStore");

(function(){
	// The stores must not run event handlers that are in the HTML they load.
	var url = require.toUrl("dojox/data/tests/stores/eventHandlers.html").toString();

	function test(name, load){
		// load() calls its argument with the text of the first item
		return {
			name: name,
			timeout: 5000,
			runTest: function(t){
				var d = new doh.Deferred();
				top.dojoxDataHandlerRan = false;
				load(function(text){
					// give the browser time to load the image and run its handler
					setTimeout(d.getTestCallback(function(){
						t.is("first", dojo.trim(text));
						t.f(top.dojoxDataHandlerRan);
					}), 300);
				}, function(error){
					d.errback(error);
				});
				return d;
			}
		};
	}

	function fetch(store, attribute){
		return function(callback, errback){
			store().fetch({
				onComplete: function(items){
					callback(store.last.getValue(items[0], attribute).replace(/<img.*/, ""));
				},
				onError: errback
			});
		};
	}

	function fetchByIdentity(store, identity, attribute){
		return function(callback, errback){
			store().fetchItemByIdentity({
				identity: identity,
				onItem: function(item){
					callback(store.last.getValue(item, attribute));
				},
				onError: errback
			});
		};
	}

	function creator(create){
		// every test needs a new store, because a store loads its HTML only once
		var get = function(){
			return get.last = create();
		};
		return get;
	}

	var table = creator(function(){
			return new dojox.data.HtmlTableStore({url: url, tableId: "table"});
		}),
		list = creator(function(){
			return new dojox.data.HtmlStore({url: url, dataId: "list"});
		}),
		search = creator(function(){
			var store = new dojox.data.OpenSearchStore({
				url: require.toUrl("dojox/data/tests/stores/opensearch_html.xml").toString(),
				itemPath: "ul li"
			});
			store._createSearchUrl = function(){
				return url;
			};
			return store;
		});

	doh.register("dojox.data.tests.stores.parseHtml", [
		test("HtmlTableStore_fetch", fetch(table, "name")),
		test("HtmlTableStore_fetchItemByIdentity", fetchByIdentity(table, 0, "name")),
		test("HtmlStore_fetch", fetch(list, "name")),
		test("HtmlStore_fetchItemByIdentity", fetchByIdentity(list, "first", "name")),
		test("OpenSearchStore_fetch", fetch(search, "content"))
	]);
})();
