define([
    	"doh/main",
    	"require",
    	"dojox/charting/tests/Theme",
    	"dojox/charting/tests/plots",
    	"dojox/charting/tests/scaler",
    	"dojox/charting/tests/labels"
], function(doh, require){
	doh.registerUrl("dojox.charting.tests.widget.Chart", require.toUrl("./widget/Chart.html"), 999999);
	doh.registerUrl("dojox.charting.tests.widget.Chart with a CSP", require.toUrl("./widget/Chart.html?csp"), 999999);
});
