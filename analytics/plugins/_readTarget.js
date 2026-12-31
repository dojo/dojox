define(["dojo/_base/array"], function(array){

	// autocomplete values of fields for passwords, one-time codes and payment cards
	var secretAutocomplete = /(^|\s)(current-password|new-password|one-time-code|cc-\S+)(\s|$)/i;

	function isSecret(node){
		return node.type == "password" ||
			secretAutocomplete.test((node.getAttribute && node.getAttribute("autocomplete")) || "");
	}

	return function(/*DOMNode*/ target, /*String[]*/ props, /*Integer*/ textContentMaxChars, /*Boolean?*/ skipEmpty){
		// summary:
		//		Returns the properties of the target of an event that a plugin reports to the server.
		// description:
		//		What the user typed into a field for a password, a one-time code or a payment card
		//		is never included, even if props contains "value".
		// target:
		//		The target of the event
		// props:
		//		The names of the properties to report, see targetProps in the README
		// textContentMaxChars:
		//		The max number of characters to report for text or textContent
		// skipEmpty:
		//		Leave out properties without a value, like "" or false

		var t = {};
		if(!target || (typeof target != "object" && typeof target != "function")){
			return t;	// Object
		}
		array.forEach(props, function(prop){
			if(!(prop in target) || (skipEmpty && !target[prop])){
				return;
			}
			if(prop == "text" || prop == "textContent"){
				// localName is lowercase in HTML documents
				if(target.localName && !/^(html|body)$/i.test(target.localName)){
					t[prop] = target[prop].substr(0, textContentMaxChars);
				}
			}else if((prop != "value" && prop != "defaultValue") || !isSecret(target)){
				t[prop] = target[prop];
			}
		});
		return t;	// Object
	};
});
