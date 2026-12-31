dojo.provide("dojox.highlight.tests.module");
//This file loads in all the test definitions.

try{
	//Load in the highlight module test.
	dojo.require("dojox.highlight.tests.highlight");
	doh.registerUrl("dojox.highlight.tests.className", dojo.moduleUrl("dojox.highlight.tests", "highlightClassName.html"), 999999);
}catch(e){
	doh.debug(e);
}
