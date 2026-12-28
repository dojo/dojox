define(["doh/main", "dojo/_base/array", "dojo/_base/lang", "dojo/dom-construct", "dojo/_base/window", "dojo/on",
	"dijit/Tooltip", "dojox/gfx", "../Chart", "../axis2d/Default", "../axis2d/Log",
	"../plot2d/Lines", "../plot2d/Pie", "../bidi/axis2d/Default", "dojo/_base/declare"],
	function(doh, arr, lang, domConstruct, win, on, Tooltip, gfx, Chart, Default, Log, Lines, Pie, BidiDefault, declare){

	// Labels are drawn as plain text, so they also have to be measured, and shown in a tooltip, as plain text.

	var font = "normal normal normal 10pt Tahoma",
		html = "a<img src='data:x' onerror='window._dojoxLabelScript = true'>";

	function width(text){
		return gfx._base._getTextBox(text, {font: font}).w;
	}

	function groupWidth(Axis){
		return function(t){
			var labels = ["a", "<i>the widest label</i>", "bb"];
			t.is(width(labels[1]), Axis.prototype._groupLabelWidth(labels, font));
			t.is(width(labels[1]), Axis.prototype._groupLabelWidth(arr.map(labels, function(label){
				return {text: label};
			}), font));
			t.is(0, Axis.prototype._groupLabelWidth([], font));
		};
	}

	function axisChart(node, Axis, args){
		return new Chart(node, {title: html}).
			addPlot("default", {type: Lines}).
			addAxis("x", lang.mixin({type: Axis, labels: [{value: 1, text: html}, {value: 2, text: "b"}]}, args)).
			addAxis("y", {vertical: true}).
			addSeries("s", [1, 2]).
			render();
	}

	function withCharts(create, check){
		// Creates charts, then runs check() when images in the labels would have had the time to fail.
		return {
			timeout: 5000,
			runTest: function(){
				var d = new doh.Deferred(), node = domConstruct.create("div", null, win.body()), charts;
				window._dojoxLabelScript = false;
				charts = create(function(){
					return domConstruct.create("div", {style: {width: "300px", height: "200px"}}, node);
				});
				setTimeout(d.getTestCallback(function(){
					try{
						check(charts);
					}finally{
						arr.forEach(charts, function(chart){ chart.destroy(); });
						domConstruct.destroy(node);
					}
				}), 500);
				return d;
			}
		};
	}

	function tooltip(Axis, value, max){
		return withCharts(function(createNode){
			var chart = new Chart(createNode()).
					addPlot("default", {type: Lines}).
					addAxis("x", {type: Axis, labels: [{value: value, text: html}], htmlLabels: true, maxLabelCharCount: 1,
						majorTickStep: 1, minorTickStep: 0.5}).
					addSeries("s", [{x: 1, y: 1}, {x: max, y: 2}]).
					render();
			arr.forEach(chart.getAxis("x").htmlElements, function(element){
				if(/^a/.test(element.firstChild.textContent)){
					on.emit(element.firstChild, "mouseover", {bubbles: true, cancelable: true});
				}
			});
			return [chart];
		}, function(){
			doh.is(html, Tooltip._masterTT.containerNode.textContent);
			doh.f(window._dojoxLabelScript);
			Tooltip._masterTT.containerNode.innerHTML = "";
		});
	}

	doh.register("dojox.charting.tests.labels", [
		function measuredAsText(t){
			t.t(width("<span>a</span>") > width("a"));
			t.t(width("&amp;") > width("&"));
		},
		function bidiTooltip(t){
			var label = "<\u05d0>", axis = new (declare([Default, BidiDefault]))(null, {}),
				chart = {node: win.body(), getTextDir: function(text){ return text == label ? "rtl" : "ltr"; }};
			t.is("<span dir='rtl'>&lt;\u05d0&gt;</span>", axis._labelTooltipContent(chart, label));
			t.is("a", axis._labelTooltipContent(chart, "a"));
		},
		{name: "groupLabelWidth Default", runTest: groupWidth(Default)},
		{name: "groupLabelWidth Log", runTest: groupWidth(Log)},
		lang.mixin({name: "HTML in labels and titles"}, withCharts(function(createNode){
			return [
				axisChart(createNode(), Default, {htmlLabels: true}),
				axisChart(createNode(), Default, {htmlLabels: false}),
				axisChart(createNode(), Log, {maxLabelSize: 20}),
				new Chart(createNode()).
					addPlot("default", {type: Pie}).
					addSeries("s", [{y: 1, text: html}, {y: 2, text: "b"}]).
					render()
			];
		}, function(){
			doh.f(window._dojoxLabelScript);
		})),
		lang.mixin({name: "tooltip Default, major tick"}, tooltip(Default, 2, 4)),
		lang.mixin({name: "tooltip Default, minor tick"}, tooltip(Default, 2.5, 4)),
		lang.mixin({name: "tooltip Log, major tick"}, tooltip(Log, 10, 10)),
		lang.mixin({name: "tooltip Log, minor tick"}, tooltip(Log, 2, 10))
	]);
});
