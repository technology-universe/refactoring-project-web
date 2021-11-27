import { Component, Input, OnInit } from '@angular/core';
import { DagreNodesOnlyLayout, Edge, Layout } from '@swimlane/ngx-graph';
import * as shape from 'd3-shape';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';


@Component({
  selector: 'app-graph-doc',
  templateUrl: './graph-doc.component.html',
  styleUrls: ['./graph-doc.component.scss']
})
export class GraphDocComponent implements OnInit {
  nodeProc = [];
  linkProc = [];
  hierarchialGraph = { nodes: [], links: [] };
  layout: Layout = new DagreNodesOnlyLayout();
  curve: any = shape.curveLinear;
  @Input()
  get node(): any { return this._node; }
  set node(node: any) {
    // debugger
    if (node != null) {
      let nodeInput = node.data;
      for (let i = 0; i < nodeInput.length; i++) {
        let IsCurrentStep = false;

        if (node.currentStep!= null && node.currentStep == nodeInput[i].id) { IsCurrentStep = true; }
        let stringNodes = nodeInput[i].name;
        var arr = stringNodes.split(" ");
        let arrLenght = arr.length;
        let arrNode1 = "";
        let arrNode2 = "";
        let newArr = [];
        if (arrLenght > 3) {
          arrNode1 = arr[0] + " " + arr[1] + " " + arr[2];
          newArr.push(arrNode1);
          let u = 3;
          while (u < arrLenght) {
            arrNode2 = arrNode2+ " " + arr[u];
            u++;
          }
          newArr.push(arrNode2);
        }
        newArr.push(nodeInput[i].label)
        let nodes = {
          id: nodeInput[i].id,
          label: newArr,
          active:IsCurrentStep
          // position: `x${i}`,
        }
        this.nodeProc.push(nodes);
      }
    }
    if (node == null) {
      this.nodeProc = [];
    }
  }
  private _node: any = null;

  @Input()
  get link(): any { return this._link; }
  set link(link: any) {
    if (link != null) {
      // console.log(link)

      for (let i = 0; i < link.length; i++) {
        let stringLinks = link[i].name;
        var arr = stringLinks.split(" ");
        let arrLenght = arr.length;
        let arrLink1 = "";
        let arrLink2 = "";
        let newArr = [];
        if (arrLenght > 3) {
          arrLink1 = arr[0] + " " + arr[1] + " " + arr[2];
          newArr.push(arrLink1);
          let u = 3;
          while (u < arrLenght) {
            arrLink2 = arrLink2+ " " + arr[u];
            u++;
          }
          newArr.push(arrLink2);
        }

        let links = {
          source: link[i].source.id,
          target: link[i].target.id,
          // label: newArr,
          label: link[i].name,

        }
        this.linkProc.push(links);
      }
      // this.showGraph();

    }
    if (link == null) {
      this.linkProc = [];
    }
  }
  private _link: any = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  public ngOnInit(): void {
    var app = this;
    setTimeout(function(){ app.showGraph(); }, 500);

  }

  showGraph() {
    // console.log(this.nodeProc, this.linkProc);
    this.hierarchialGraph.nodes = this.nodeProc;
    // console.log(this.hierarchialGraph.nodes)
    this.hierarchialGraph.links = this.linkProc;
  }

  onNodeClick(node) {
    console.log(node)
  }

}
