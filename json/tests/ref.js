dojo.provide("dojox.json.tests.ref");
dojo.require("dojox.json.ref");

dojox.json.tests.ref.getPolluted = function(){
	// summary:
	//		Returns Object.prototype.polluted, and cleans up so that a failure doesn't break the other tests.
	var polluted = {}.polluted;
	for(var i in {}){
		delete Object.prototype[i];
	}
	return polluted;
};

doh.register("dojox.json.tests.ref", [
	function fromRefJson(t) {
		var testStr = '{a:{$ref:"#"},id:"root",c:{d:"e",f:{$ref:"root.c"}},b:{$ref:"#.c"},"an array":["a string"],"a string":{$ref:"#an array.0"}}';

		var mirrorObj = dojox.json.ref.fromJson(testStr);
		t.assertEqual(mirrorObj, mirrorObj.a);
		t.assertEqual(mirrorObj.c, mirrorObj.c.f);
		t.assertEqual(mirrorObj.c, mirrorObj.b);
		t.assertEqual(mirrorObj["a string"], "a string");
	},
	function toAndFromRefJson(t) {
		var testObj = {a:{},b:{"has space":{}}};
		testObj.a.d= testObj;
		var arrayItem = testObj.array = [{}];
		arrayItem[1] = arrayItem[0];
		testObj.b.g=testObj.a;
		testObj.b["has space"].f = testObj.b;
		testObj.b.h=testObj.a;
		var mirrorObj = dojox.json.ref.fromJson(dojox.json.ref.toJson(testObj));
		t.assertEqual(mirrorObj.a.d, mirrorObj);
		t.assertEqual(mirrorObj.b.g, mirrorObj.a);
		t.assertEqual(mirrorObj.b["has space"].f, mirrorObj.b);
		t.assertEqual(mirrorObj.b.h, mirrorObj.a);
		t.assertEqual(mirrorObj.array[0], mirrorObj.array[1]);
	},
	function toJsonGeneratedIds(t){ 
		// Make obj reference b twice to ensure that there is at least one $ref 
		// from obj to b. 
	 	var b = {__id: 'bId', x: 2}, 
	 	obj = {a: 1, b1: b, b2: b}; 
	 	dojox.json.ref.toJson(obj); 
	 	t.f(obj.hasOwnProperty('__id'), 'obj has __id property.'); 
	 	t.t(obj.b1 === b, 'obj.b1 !== b'); 
	 	t.t(obj.b2 === b, 'obj.b2 !== b'); 
	 	t.is('bId', b.__id, 'b.__id'); 
	}, 
	function usingSchemas(t) {
		var testStr = '{id:"/dog/1",eats:{$ref:"/cat/2"},aTime:"2008-11-07T20:26:17-07:00"}';
		var schemas = {
			"/dog/":{prototype:{barks:true},properties:{aTime:{format:'date-time'}}},
			"/cat/":{prototype:{meows:true}}
		}
		var testObj = dojox.json.ref.fromJson(testStr,{
			schemas:schemas
		});
		t.t(testObj.barks);
		t.t(testObj.aTime instanceof Date);
		t.t(testObj.eats.meows);
	},
	function secondLevelLazy(t) {
		var testStr = '[{$ref:1,foo:"bar"},{$ref:2, me:{$ref:2},first:{$ref:1}}]';
		var mirrorObj = dojox.json.ref.fromJson(testStr);
		t.is(mirrorObj[0].foo,"bar");
		t.is(mirrorObj[1],mirrorObj[1].me);
		t.is(mirrorObj[0],mirrorObj[1].first);
	},
	function builtInNamesAsIds(t) {
		// Ids that are also names of properties that every object has
		function check(data, args){
			var result = dojox.json.ref.resolveJson(data, args);
			t.is(undefined, dojox.json.tests.ref.getPolluted(), "Object.prototype.polluted");
			t.is("yes", result.polluted || result.prototype.polluted, "value in the result");
			return result;
		}
		check({id: "__proto__", polluted: "yes"});
		check({id: ["__proto__"], polluted: "yes"});
		check({id: "../__proto__", polluted: "yes"}, {idPrefix: "Table/"});
		check({polluted: "yes"}, {defaultId: "__proto__"});
		check({id: "constructor", prototype: {polluted: "yes"}});

		var index = {};
		check({id: "__proto__", polluted: "yes"}, {index: index});
		t.is(undefined, index.polluted, "prototype of the index");

		// such an id still works for references, except for __proto__
		var obj = dojox.json.ref.resolveJson({id: "constructor", a: {$ref: "constructor"}, b: {$ref: "toString"}, c: {id: "toString"}});
		t.t(obj === obj.a, "reference to the id constructor");
		t.t(obj.c === obj.b, "reference to the id toString");
	},
	function protoKey(t) {
		// JSON.parse() makes "__proto__" a normal property
		function resolve(str, args){
			var result = dojox.json.ref.resolveJson(JSON.parse(str), args);
			t.is(undefined, dojox.json.tests.ref.getPolluted(), "Object.prototype.polluted");
			return result;
		}
		var result = resolve('[{"id": "1", "a": 1}, {"id": "1", "a": 2, "__proto__": {"polluted": "yes"}}]');
		t.t(result[0] === result[1], "same object");
		t.is(2, result[0].a, "updated value");
		t.is(undefined, result[0].polluted, "prototype of the object");

		result = resolve('{"a": {"__proto__": {"b": 1}}}');
		t.f(result.a.hasOwnProperty("__proto__"), "the key is removed");

		// two responses that use the same index, as in dojox/rpc/JsonRest
		var args = {index: {}, idPrefix: "/Table/"};
		result = resolve('{"id": "1", "child": {}}', args);
		resolve('{"id": "1", "child": {"name": "new", "__proto__": {"polluted": "yes"}}}', args);
		t.is("new", result.child.name, "updated child");
		t.is(undefined, result.child.polluted, "prototype of the child");

		// objects of a schema share its prototype
		var schemas = {"/dog/": {prototype: {barks: true}}};
		result = resolve('{"id": "/dog/1", "__proto__": {"__proto__": {"meows": true}}}', {schemas: schemas});
		t.t(result.barks, "prototype from the schema");
		t.is(undefined, schemas["/dog/"].prototype.meows, "prototype of the schema");

		// an update of an object that has a Date
		args = {index: {}};
		dojox.json.ref.resolveJson({id: "1", when: new Date()}, args);
		resolve('{"id": "1", "when": {"__proto__": {"polluted": "yes"}}}', args);
		var polluted = new Date().polluted;
		delete Date.prototype.polluted;
		t.is(undefined, polluted, "Date.prototype");

		// a reference as the value
		result = resolve('[{"id": "1", "admin": true}, {"id": "2", "__proto__": {"$ref": "1"}}]');
		t.is(undefined, result[1].admin, "prototype from a reference");
	},
	function updateThroughReference(t) {
		// the second object updates the one that the reference returned
		dojox.json.ref.resolveJson([{id: "1", x: {$ref: "1#constructor.prototype"}}, {id: "1", x: {polluted: "yes"}}]);
		t.is(undefined, dojox.json.tests.ref.getPolluted(), "Object.prototype.polluted");
	},
	function builtInNamesInReferences(t) {
		// resolveJson() only strips the first quote, so "['__proto__]" is the property __proto__
		var refs = ["__proto__", "#__proto__", "constructor", "#constructor", "#constructor.prototype",
			"#a.constructor.prototype", "#a['__proto__]", "../__proto__"];
		for(var i = 0; i < refs.length; i++){
			var x = dojox.json.ref.resolveJson({a: {}, x: {$ref: refs[i]}}, {idPrefix: "Table/"}).x;
			t.t(x !== Object.prototype && typeof x != "function", refs[i]);
		}

		// properties in the data can have these names, and references can use properties from a schema's prototype
		var obj = dojox.json.ref.resolveJson({constructor: {b: 1}, x: {$ref: "#constructor"}, y: {$ref: "#constructor.b"}});
		t.is(1, obj.x.b, "own property");
		t.is(1, obj.y, "path through an own property");
		obj = dojox.json.ref.resolveJson({id: "/dog/1", x: {$ref: "/dog/1#legs"}}, {schemas: {"/dog/": {prototype: {legs: 4}}}});
		t.is(4, obj.x, "property from the schema's prototype");
	}
	
	/*,
	function performanceTest(t) {
		var normalishJson= '[{"id":"1",	"created":"2007-10-23T14:40:18Z","address":"somewhere","phoneNumber":"555-5555","comment":"this is great",	"firstName":"Jim",	"lastName":"Jones"},{"id":"20","created":"2008-06-03T19:45:12Z",	"firstName":"Kristopher",	"lastName":"dddddd"	},{"id":"23",	"foo":"ba=sr",	"firstName":"Jennika",	"lastName":"Zyp"	}]';
		var now = new Date().getTime();
		for(var i=0;i<1000;i++){
		}
		console.log("Just Loop",new Date().getTime()-now);
		now = new Date().getTime();
		var result;
		for(i=0;i<1000;i++){
			result = dojo.fromJson(normalishJson);
		}
		console.log("Normal fromJson",new Date().getTime()-now, result, normalishJson.length);
		now = new Date().getTime();
		for(i=0;i<1000;i++){
			result = dojox.json.ref.fromJson(normalishJson);
		}
		console.log("JSON Referencing toJson",new Date().getTime()-now, result);
	}*/
]);
