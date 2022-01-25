import { Component, Input, OnInit } from '@angular/core';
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
  idx: any;
  hierarchialGraph = { nodes: [], links: [] };
  curve = shape.curveBundle.beta(1);
  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    if (data != null) {
      let nodeInput = data.node;
      let linkInput = data.link;
      let currentStep = data.currentStep;

      for (let i = 0; i < linkInput.length; i++) {
        let color = '';
        let a = linkInput[i].styleUI;
        var b = JSON.parse(a)
      
        let links = {
          source: linkInput[i].source.id,
          target: linkInput[i].target.id,
          label: linkInput[i].name,

          active: color
        }
        this.linkProc.push(links);
      }

      for (let i = 0; i < nodeInput.length; i++) {
        let active = '';
        if (currentStep != null && currentStep == nodeInput[i].id) {
          active = 'current';
          this.idx = nodeInput[i].baseStep.seqNum;
        }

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
        newArr.push(nodeInput[i].label)

        let nodes = {
          id: nodeInput[i].id,
          label: newArr,
          active: active,
          seqNum: nodeInput[i].baseStep.seqNum
        }
        this.nodeProc.push(nodes);
      }
      this.showGraph();

    }
    if (data == null) {
      this.linkProc = [];
    }
  }
  private _data: any = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  public ngOnInit(): void {
    var app = this;
  }

  showGraph() {
    this.hierarchialGraph.nodes = this.nodeProc;
    this.hierarchialGraph.links = this.linkProc;
  }

  onNodeClick(node) {
  }

}
