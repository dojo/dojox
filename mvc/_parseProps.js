define([
	"dojo/_base/lang",
	"dojo/json5",
	"./sync"
], function(lang, json5, sync){
	// module:
	//		dojox/mvc/_parseProps

	// Matches at(target, 'property'), and the direction(), transform() and equals() calls after it.
	// Strings and comments match too, to skip what looks like at() in them.
	var string = /'(?:[^'\\]|\\[\s\S])*'|"(?:[^"\\]|\\[\s\S])*"/.source,
		comment = /\/\/.*|\/\*[\s\S]*?\*\//.source,
		arg = "\\s*(" + string + "|[\\w$.]+)\\s*",
		atCall = new RegExp(string + "|" + comment + "|(?:\\bdojox\\.mvc\\.)?\\bat\\s*\\(" + arg + "(?:," + arg + ")?\\)" +
			"((?:\\s*\\.\\s*(?:direction|transform|equals)\\s*\\(\\s*[\\w$.]+\\s*\\))*)", "g");

	return function(/*String*/ props, /*Object*/ self){
		// summary:
		//		Reads data-mvc-bindings, data-mvc-child-props or data-mvc-child-bindings without eval(),
		//		for has("csp-restrictions").
		// description:
		//		The attribute has to be JSON5, except that a value can be a dojox/mvc/at handle:
		//
		//	|	value: at('rel:', 'First')
		//	|	label: at(this.target, 'First').direction(at.from).transform(myConverter)
		//
		//		The arguments of at() can be strings, properties of "this" and global variables, those of the methods only the last two.
		//		Other JavaScript expressions throw an error.
		// props: String
		//		The value of the attribute.
		// self: Object
		//		The object that "this" stands for in props.
		// tags:
		//		private

		var handles = [];

		function getValue(/*String*/ arg){
			if(/^['"]/.test(arg)){
				return json5.parse(arg);
			}
			if(/^this(\.|$)/.test(arg)){
				return lang.getObject(arg.substr(5), false, self);
			}
			var value = lang.getObject(arg);
			if(value === undefined){
				throw new ReferenceError(arg + " is not defined, in \"" + props + "\"");
			}
			return value;
		}

		var json = props.replace(atCall, function(match, target, targetProp, calls){
			if(!target){
				return match;
			}
			var handle = {
				atsignature: "dojox.mvc.at",
				target: getValue(target),
				targetProp: targetProp && getValue(targetProp),
				bindDirection: sync.both
			};
			calls.replace(/(\w+)\s*\(\s*([\w$.]+)/g, function(match, method, arg){
				if(method == "direction"){
					// at.from, at.to and at.both don't need a global called "at"
					var direction = /^(?:dojox\.mvc\.)?(?:at|sync)\.(from|to|both)$/.exec(arg);
					handle.bindDirection = direction ? sync[direction[1]] : getValue(arg);
				}else{
					handle[method == "equals" ? "equalsCallback" : "converter"] = getValue(arg);
				}
			});
			return "{'dojox/mvc/at': " + handles.push(handle) + "}";
		});

		return json5.parse("{" + json + "}", function(key, value){
			return value && handles[value["dojox/mvc/at"] - 1] || value;
		});
	};
});
