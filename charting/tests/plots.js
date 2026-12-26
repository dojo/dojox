define(["doh/main", "require"], function(doh, require){

	doh.registerUrl("dojox.charting.tests.plots", require.toUrl("./plots.html"), 999999);
	doh.registerUrl("dojox.charting.tests.plots with a CSP", require.toUrl("./plots.html?csp"), 999999);
});
