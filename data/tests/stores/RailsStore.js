dojo.provide("dojox.data.tests.stores.RailsStore");
dojo.require("dojox.data.RailsStore");

doh.register("dojox.data.tests.stores.RailsStore",
	[
		function setUp(){
			var store = new dojox.data.RailsStore({target: "/notes/", idAttribute: "id"});
			// the URL of a PUT or DELETE
			dojox.data.tests.stores.RailsStore.writeUrl = function(id){
				return store.service._getRequest(id).url;
			};
			// the URL of a GET
			dojox.data.tests.stores.RailsStore.readUrl = function(id, args){
				return store.service._getRequest(id, args || {}).url;
			};
		},
		function ordinaryIds(t){
			var writeUrl = dojox.data.tests.stores.RailsStore.writeUrl;
			var readUrl = dojox.data.tests.stores.RailsStore.readUrl;
			t.is("/notes/5.json", writeUrl(5));
			t.is("/notes/my-note.2.json", writeUrl("my-note.2"));
			t.is("/notes/5/comments/7.json", writeUrl("5/comments/7"));
			t.is("/notes.json", writeUrl(""));
			t.is("/notes/5.json", readUrl("5"));
			t.is("/notes.json", readUrl(""));
		},
		function queries(t){
			var readUrl = dojox.data.tests.stores.RailsStore.readUrl;
			t.is("/notes.json?text=a%20b", readUrl({text: "a b"}));
			t.is("/notes.json?text=a", readUrl("", {query: "?text=a"}));
			t.is("/notes/5.json?text=a", readUrl("", {queryStr: "5?text=a"}));
		},
		function idsThatLeaveTheTarget(t){
			var ids = ["..", "../users/7", "..%2fusers/7", "%2E%2E/users/7", "..\\users\\7", "5/../../users/7", "5#x"];
			dojo.forEach(ids, function(id){
				t.e(Error, dojox.data.tests.stores.RailsStore, "writeUrl", [id]);
				t.e(Error, dojox.data.tests.stores.RailsStore, "readUrl", [id]);
			});
		},
		function idOfAWriteIsNotAQuery(t){
			t.e(Error, dojox.data.tests.stores.RailsStore, "writeUrl", ["5.json?admin=1&x="]);
			t.is("/notes/a=b.json", dojox.data.tests.stores.RailsStore.writeUrl("a=b"));
		}
	]
);
