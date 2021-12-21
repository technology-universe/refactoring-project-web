import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import * as shape from 'd3-shape';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

export const backGroundColor = [
  '#a95963',
  '#aae3f5',
  '#adcded',
  '#a27ea8',
  '#a8385d',
  '#7aa3e5',
  'hsla(180, 48%, 52%, 1)',
  'hsla(30, 100%, 63%, 1)',
  'hsla(105, 87%, 35%, 1)',
  'hsla(202, 100%, 38%, 1)',
  'hsla(26, 91%, 54%, 1)',
  'rgb(93, 128, 25 , 0.8)',
  'rgb(57, 150, 142 , 0.8)',
  'rgb(26, 146, 74 , 0.8)',
  'rgb(38, 169, 208 , 0.8)'
]

@Component({
  selector: 'detail-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.scss']
})
export class GraphComponent implements OnInit {
  autoCenter: boolean;
  autoZoom: boolean;
  isLoading: boolean = true;
  nodeProc = [];
  linkProc = [];

  
  hierarchialGraph = { nodes: [], links: [] };
  curve = shape.curveBundle.beta(1);

  @Input()
  get data(): any { return this._data; }
  set data(data: any) {
    if (data != null) {
      let nodeInput = data.node;
      let linkInput = data.link;
      // let prevProcStep = data.prevProcStep;
      // let procStepLink = data.procStepLink;
      let backOrGo: string = '';

      //link tranfer
      for (let i = 0; i < linkInput.length; i++) {
        // let color = '';
        // let a = linkInput[i].styleUI;
        // var b = JSON.parse(a)

        let links = {
          source: linkInput[i].source.id,
          target: linkInput[i].target.id,
          label: linkInput[i].name,
        }
        this.linkProc.push(links);
      }

      // node tranfer
      for (let i = 0; i < nodeInput.length; i++) {
        // let active = '';
        let color = backGroundColor[i];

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
          label1:stringNodes,
          color:color
        }
        // console.log(nodes)
        this.nodeProc.push(nodes);
      }
      // debugger
      this.showGraph();

    }
    if (data == null) {
      this.nodeProc = [];
      this.linkProc = [];
    }
  }
  private _data: any = null;

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  public ngOnInit(): void {


  }

  showGraph() {
    this.hierarchialGraph.nodes = this.nodeProc;
    this.hierarchialGraph.links = this.linkProc;
    setTimeout(() => {
      this.autoZoom = true;
      this.autoCenter = true;
      this.isLoading = false;
    },500)
 
    // var app = this;


  }

  onNodeClick(node) {
  }

}
