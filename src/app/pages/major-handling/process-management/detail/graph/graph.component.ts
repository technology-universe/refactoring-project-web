import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import * as shape from 'd3-shape';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'detail-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.scss']
})
export class GraphComponent implements OnInit {

  nodeProc = [];
  linkProc = [];
  hierarchialGraph = { nodes: [], links: [] };
  curve = shape.curveBundle.beta(1);
  @Input()
  get node(): any { return this._node; }
  set node(node: any) {
    // debugger
    if (node != null) {
      let nodeInput = node;
      for (let i = 0; i < nodeInput.length; i++) {
        let IsCurrentStep = false;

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
            arrNode2 = arrNode2 + " " + arr[u];
            u++;
          }
          newArr.push(arrNode2);
        }
        // newArr.push(nodeInput[i].label)
        let nodes = {
          id: nodeInput[i].id,
          label: newArr,
          active: IsCurrentStep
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
    setTimeout(function () { app.showGraph(); }, 1000);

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
