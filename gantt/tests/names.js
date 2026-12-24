define([
	"doh/runner",
	"dojo/query",
	"dojo/dom-construct",
	"../GanttChart"
], function(doh, query, domConstruct, GanttChart){

	var NAME = "<img src=x onerror=\"window.__ganttXss=1\">task",
		PROJECT = "<img src=x onerror=\"window.__ganttXss=2\">project",
		OWNER = "<img src=x onerror=\"window.__ganttXss=3\">owner",
		JSON_DATA = {
			identifier: "id",
			items: [{
				id: 1,
				name: PROJECT,
				startdate: "2012-11-11",
				tasks: [{
					id: 1,
					name: NAME,
					starttime: "2012-11-11",
					duration: 50,
					percentage: 50,
					previousTaskId: "",
					taskOwner: OWNER,
					children: []
				}]
			}]
		};

	function buildChart(data){
		var container = domConstruct.create("div", {id: "ganttNamesTest"}, document.body);
		var chart = new GanttChart({height: 400, width: 800, withResource: true, readOnly: true}, domConstruct.create("div", null, container));
		chart.init();
		chart.loadJSONString(JSON.stringify(data));
		chart.buildUIContent();
		return {chart: chart, container: container};
	}

	function textOf(node){
		return (node.textContent || "").replace(/^\s+|\s+$/g, "");
	}

	doh.register("dojox.gantt.tests.names", [
		function namesAreShownAsText(t){
			window.__ganttXss = 0;
			var built = buildChart(JSON_DATA),
				container = built.container;
			try{
				t.is(0, query("img", container).length, "no element injected from names or owners");
				t.is(0, window.__ganttXss, "no handler ran");
				t.is(NAME, textOf(query(".ganttTaskTaskNameItem", container)[0]), "task name");
				t.is(PROJECT, textOf(query(".ganttProjectNameItem", container)[0]), "project name");
				t.t(textOf(query(".ganttTaskDescTask", container)[0]).indexOf(OWNER) >= 0, "task owner text");
				t.is(OWNER, textOf(query(".ganttOwnerNameItem", container)[0]), "owner in resource panel");
			}finally{
				built.chart.destroy && built.chart.destroy();
				domConstruct.destroy(container);
			}
		},
		function setNameAndOwnerUseText(t){
			window.__ganttXss = 0;
			var built = buildChart({identifier: "id", items: [{id: 1, name: "p", startdate: "2012-11-11",
					tasks: [{id: 1, name: "t", starttime: "2012-11-11", duration: 50, percentage: 50,
						previousTaskId: "", taskOwner: "o", children: []}]}]}),
				container = built.container;
			try{
				var projectControl = built.chart.arrProjects[0],
					taskControl = projectControl.arrTasks[0];
				taskControl.setName(NAME);
				taskControl.setTaskOwner(OWNER);
				projectControl.setName(PROJECT);
				t.is(0, query("img", container).length, "no element injected by setters");
				t.is(0, window.__ganttXss, "no handler ran");
				t.is(NAME, textOf(taskControl.cTaskNameItem[0]), "setName text");
				t.is(PROJECT, textOf(projectControl.projectNameItem), "project setName text");
				t.t(textOf(taskControl.descrTask).indexOf(OWNER) >= 0, "setTaskOwner text");
			}finally{
				built.chart.destroy && built.chart.destroy();
				domConstruct.destroy(container);
			}
		}
	]);
});
