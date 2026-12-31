define([
	'intern!object',
	'intern/chai!assert',
	'../OData'
], function (registerSuite, assert, OData) {

	function newStore(props){
		var store = new OData(props || {});
		store.target = 'svc/Items';
		return store;
	}

	// collects the query object that getChildren() passes on, so that no request is made
	function collectingStore(){
		var store = newStore();
		store.query = function(query){
			store.collected = query;
			return [];
		};
		return store;
	}

	registerSuite({
		name: 'OData',

		'a wildcard query builds a startswith filter': function(){
			var query = {Title: 'rep*'};
			newStore().buildQueryString(query);
			assert.strictEqual(query.$filter, "startswith(Title,'rep')");
		},

		'a leading wildcard builds an endswith filter': function(){
			var query = {Title: '*rep'};
			newStore().buildQueryString(query);
			assert.strictEqual(query.$filter, "endswith(Title,'rep')");
		},

		'a quote in a value is written as two quotes': function(){
			var query = {Title: "a'b*"};
			newStore().buildQueryString(query);
			assert.strictEqual(query.$filter, "startswith(Title,'a''b')");
		},

		'a value cannot add to the filter expression': function(){
			// what a search field would send for this text, with the wildcard of queryExpr
			var query = {Title: "x' or 1 eq 1 or Title eq '*"};
			newStore().buildQueryString(query);
			// one predicate, with the whole value inside the literal
			assert.strictEqual(query.$filter, "startswith(Title,'x'' or 1 eq 1 or Title eq ''')");
		},

		'getChildren filters on the identity of the parent': function(){
			var store = collectingStore();
			store.getChildren({id: 5});
			assert.strictEqual(store.collected.$filter, 'id eq 5');
			assert.strictEqual(store.collected.$expand, 'children');
		},

		'getChildren writes a string identity as a literal': function(){
			var store = collectingStore();
			store.getChildren({id: "it's"});
			assert.strictEqual(store.collected.$filter, "id eq 'it''s'");
		},

		'an id that names a key is accepted': function(){
			var store = newStore();
			var ids = ['5', "'abc'", "'file.txt'", 'a=1,b=2', "'a b'", 'guid%27x%27'];
			for(var i = 0; i < ids.length; i++){
				assert.strictEqual(store._checkId(ids[i]), ids[i]);
			}
		},

		'an id that leaves the key is rejected': function(){
			var store = newStore();
			var ids = ['5)/Admin(1', '../Admin', '..%2fAdmin', '5#x', '5?$filter=true', '5%29/Admin%281'];
			for(var i = 0; i < ids.length; i++){
				/*jshint loopfunc:true */
				assert.throws(function(){
					store.get(ids[i]);
				}, 'Invalid id', '', 'get should reject ' + ids[i]);
				assert.throws(function(){
					store.remove(ids[i]);
				}, 'Invalid id', '', 'remove should reject ' + ids[i]);
				assert.throws(function(){
					store.put({id: ids[i]});
				}, 'Invalid id', '', 'put should reject ' + ids[i]);
			}
		}
	});
});
