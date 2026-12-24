define(["dojo", "dojox", "doh", "../DomParser"], function(dojo, dojox, doh){

	function text(entities, content){
		var doc = dojox.xml.DomParser.parse("<!DOCTYPE r [" + entities + "]><r>" + content + "</r>");
		return doc.getElementsByTagName("r")[0].childNodes[0].nodeValue;
	}

	doh.register("dojox.xml.tests.DomParser", [
		function replacesEntities(t){
			t.is("one two one", text('<!ENTITY a "one"><!ENTITY b "two">', "&a; &b; &a;"));
			t.is("x one", text('<!ENTITY b "x &a;"><!ENTITY a "one">', "&b;"));
		},
		function entitiesAreText(t){
			// not a regular expression, and not a pattern for replace()
			t.is("&axb; one", text('<!ENTITY a.b "one">', "&axb; &a.b;"));
			t.is("$& $1", text('<!ENTITY a "$& $1">', "&a;"));
		},
		function limitsLength(t){
			var entities = "", error;
			for(var i = 0; i < 12; i++){
				entities += '<!ENTITY e' + i + ' "&e' + (i + 1) + ';&e' + (i + 1) + ';&e' + (i + 1) + ';&e' + (i + 1) + ';">';
			}
			try{
				text(entities + '<!ENTITY e12 "x">', "&e0;");
			}catch(e){
				error = e;
			}
			t.t(/too long/.test(error && error.message));
		}
	]);
});
