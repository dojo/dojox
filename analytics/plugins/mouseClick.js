define(["dojo/_base/lang","../_base", "dojo/_base/config", "dojo/_base/window", "dojo/on", "./_readTarget"
], function(lang, dxa, config, window, on, readTarget){

	// window startup data
	return (dxa.plugins.mouseClick = new (function(){
		this.addData = lang.hitch(dxa, "addData", "mouseClick");
		this.targetProps = config["targetProps"] || ["id","className","nodeName", "localName","href", "spellcheck", "lang"];
		this.textContentMaxChars = config["textContentMaxChars"] || 50;

		this.onClick = function(e){
			this.addData(this.trimEvent(e));
		};
		on(window.doc, "click", lang.hitch(this, "onClick"));

		this.trimEvent = function(e){
			var t = {};
			for(var i in e){
				switch(i){
					case "target":
					case "originalTarget":
					case "explicitOriginalTarget":
						//var props = ["id","className","nodeName", "localName","href", "spellcheck", "lang"];
						t[i] = readTarget(e[i], this.targetProps, this.textContentMaxChars, true);
						break;
					case "clientX":
					case "clientY":
					case "pageX":
					case "pageY":
					case "screenX":
					case "screenY":
						t[i] = e[i];
						break;
				}
			}
			return t;
		};
	})());
});
