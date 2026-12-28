define(["dojo/_base/declare", "dojo/dom-style"],
	function(declare, domStyle){
	// module:
	//		dojox/charting/bidi/axis2d/Default			
	return declare(null, {
		_labelTooltipContent: function(chart, label){
			// additional preprocessing of the labels, needed for rtl base text direction in LTR
			// GUI, or for ltr base text direction for RTL GUI.

			var isChartDirectionRtl = (domStyle.get(chart.node,"direction") == "rtl");
			var isBaseTextDirRtl = (chart.getTextDir(label) == "rtl");
			var content = this.inherited(arguments);

			if(isBaseTextDirRtl && !isChartDirectionRtl){
				content = "<span dir='rtl'>" + content +"</span>";
			}
			if(!isBaseTextDirRtl && isChartDirectionRtl){
				content = "<span dir='ltr'>" + content +"</span>";
			}
			return content;
		},
		
		_isRtl: function(){
			return this.chart.isRightToLeft();
		}
	});
});

