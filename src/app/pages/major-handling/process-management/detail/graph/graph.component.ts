import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import * as shape from 'd3-shape';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { Subject } from 'rxjs';

@Component({
  selector: 'detail-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.scss']
})
export class GraphComponent implements OnInit {
  autoCenter: boolean;
  autoZoom: boolean;
  isLoading: boolean = true;
  // zoomEnabled: boolean = true;
  nodeProc = [];
  linkProc = [];
  // zoomToFit$: boolean;
  // update$: boolean;
  // center$: boolean;

  // zoomToFit$Ob = this.zoomToFit$.asObservable();
      // private statistic = new BehaviorSubject<any>('');
    // statisticOb = this.statistic.asObservable();
  
  hierarchialGraph = { nodes: [], links: [] };
  curve = shape.curveBundle.beta(1);
  // @Input()
  // get node(): any { return this._node; }
  // set node(node: any) {
  //   if (node != null) {
  //     let nodeInput = node;
  //     for (let i = 0; i < nodeInput.length; i++) {
  //       let IsCurrentStep = false;

  //       let stringNodes = nodeInput[i].name;
  //       var arr = stringNodes.split(" ");
  //       let arrLenght = arr.length;
  //       let arrNode1 = "";
  //       let arrNode2 = "";
  //       let newArr = [];
  //       if (arrLenght > 3) {
  //         arrNode1 = arr[0] + " " + arr[1] + " " + arr[2];
  //         newArr.push(arrNode1);
  //         let u = 3;
  //         while (u < arrLenght) {
  //           arrNode2 = arrNode2 + " " + arr[u];
  //           u++;
  //         }
  //         newArr.push(arrNode2);
  //       }
  //       // newArr.push(nodeInput[i].label)
  //       let nodes = {
  //         id: nodeInput[i].id,
  //         label: newArr,
  //         active: IsCurrentStep
  //         // position: `x${i}`,
  //       }
  //       this.nodeProc.push(nodes);
  //     }
  //   }
  //   if (node == null) {
  //     this.nodeProc = [];
  //   }
  // }
  // private _node: any = null;

  // @Input()
  // get link(): any { return this._link; }
  // set link(link: any) {
  //   if (link != null) {

  //     for (let i = 0; i < link.length; i++) {


  //       let links = {
  //         source: link[i].source.id,
  //         target: link[i].target.id,
  //         label: link[i].name,

  //       }
  //       this.linkProc.push(links);
  //     }

  //   }
  //   if (link == null) {
  //     this.linkProc = [];
  //   }
  // }
  // private _link: any = null;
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

      // node tranfer
      for (let i = 0; i < nodeInput.length; i++) {
        let active = '';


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
