define(["doh/main", "require", "dojo/sniff"], function(doh, require, has){

	doh.registerUrl("dojox.mobile.tests.doh.templating", require.toUrl("./TemplatedWidgetsTests.html"),999999);
	doh.registerUrl("dojox.mobile.tests.doh.templating", require.toUrl("./CspRestrictionsTests.html"),999999);
	doh.registerUrl("dojox.mobile.tests.doh.templating", require.toUrl("./CspRestrictionsTests.html") + "?csp-restrictions",999999);
});



