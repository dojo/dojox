dojo.provide("dojox.html.tests.module");
try{
	dojo.requireIf(dojo.isBrowser, "dojox.html.tests.entities");
	dojo.requireIf(dojo.isBrowser, "dojox.html.tests.format");
	dojo.requireIf(dojo.isBrowser, "dojox.html.tests.sanitizeHref");
	if(dojo.isBrowser){
		doh.registerUrl("dojox.html.tests.csp", dojo.moduleUrl("dojox", "html/tests/csp.html"), 999999);
	}
}catch(e){
	doh.debug(e);
}

