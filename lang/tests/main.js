dojo.provide("dojox.lang.tests.main");

try{
	dojo.require("dojox.lang.tests.listcomp");
	dojo.require("dojox.lang.tests.lambda");
	dojo.require("dojox.lang.tests.expression");
	dojo.require("dojox.lang.tests.fold");
	dojo.require("dojox.lang.tests.curry");
	dojo.require("dojox.lang.tests.misc");
	dojo.require("dojox.lang.tests.array");
	dojo.require("dojox.lang.tests.object");
	dojo.require("dojox.lang.tests.oo_mixin");
	dojo.require("dojox.lang.tests.async");
	dojo.require("dojox.lang.tests.recomb");
	dojo.require("dojox.lang.tests.observable");
	dojo.require("dojox.lang.tests.docs");
	dojo.require("dojox.lang.tests.typed");
	dojo.require("dojox.lang.tests.utils");
}catch(e){
	doh.debug(e);
}

if(dojo.isBrowser){
	// with and without a Content Security Policy that blocks eval()
	doh.registerUrl("dojox.lang.tests.csp-restrictions", dojo.moduleUrl("dojox.lang", "tests/csp-restrictions.html"), 999999);
	doh.registerUrl("dojox.lang.tests.csp-restrictions", dojo.moduleUrl("dojox.lang", "tests/csp-restrictions.html") + "?csp-restrictions", 999999);
}
