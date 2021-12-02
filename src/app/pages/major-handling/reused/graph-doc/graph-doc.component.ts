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
  // @Input()
  // get node(): any { return this._node; }
  // set node(node: any) {
  //   // debugger
  //   if (node != null) {
  //     let nodeInput = node.data;
  //     for (let i = 0; i < nodeInput.length; i++) {
  //       let IsCurrentStep = false;

  //       if (node.currentStep != null && node.currentStep == nodeInput[i].id) { IsCurrentStep = true; }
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
  //       newArr.push(nodeInput[i].label)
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
  //     // console.log(link)

  //     for (let i = 0; i < link.length; i++) {
  //       let stringLinks = link[i].name;
  //       var arr = stringLinks.split(" ");
  //       let arrLenght = arr.length;
  //       let arrLink1 = "";
  //       let arrLink2 = "";
  //       let newArr = [];
  //       if (arrLenght > 3) {
  //         arrLink1 = arr[0] + " " + arr[1] + " " + arr[2];
  //         newArr.push(arrLink1);
  //         let u = 3;
  //         while (u < arrLenght) {
  //           arrLink2 = arrLink2 + " " + arr[u];
  //           u++;
  //         }
  //         newArr.push(arrLink2);
  //       }

  //       let links = {
  //         source: link[i].source.id,
  //         target: link[i].target.id,
  //         // label: newArr,
  //         label: link[i].name,

  //       }
  //       this.linkProc.push(links);
  //     }
  //     // this.showGraph();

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
      // console.log(data)
      // debugger
      let nodeInput = data.node;
      let linkInput = data.link;
      // let prevProcStep = data.prevProcStep;
      let currentStep = data.currentStep;
      // let procStepLink = data.procStepLink;
      let backOrGo: string = '';

      //link tranfer
      for (let i = 0; i < linkInput.length; i++) {
        let color = '';
        // debugger
        let a = linkInput[i].styleUI;
        var b = JSON.parse(a)
        // var keys = Object.keys(b);
        // for (let i = 0; i < keys.length; i++) {
        //   console.log(b[keys[i]])
        // }
        // if (linkInput[i].id == procStepLink.id) {
        //   if (procStepLink.name == 'Trả về' || procStepLink.name == 'Từ chối') {
        //     color = 'back';
        //     backOrGo = 'back'
        //   }
        //   else {
        //     color = 'go';
        //     backOrGo = 'go';

        //   }
        // }
        let links = {
          source: linkInput[i].source.id,
          target: linkInput[i].target.id,
          label: linkInput[i].name,
          // textColor: b.textColor,
          // lineColor:b.lineColor
          active: color
        }
        this.linkProc.push(links);
      }

      // node tranfer
      for (let i = 0; i < nodeInput.length; i++) {
        let active = '';
        if (currentStep != null && currentStep == nodeInput[i].id) {
          active = 'current';
          this.idx = nodeInput[i].baseStep.seqNum;
        }
        // if (nodeInput[i].id == prevProcStep.id) {
        //   if (backOrGo == 'go') {
        //     active = 'go';
        //   }
        //   if (backOrGo == 'back') {
        //     active = 'back';
        //   }
        // }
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


      // console.log(this.nodeProc)
      // console.log(this.linkProc)
      // console.log(data)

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
    // setTimeout(function () { app.showGraph(); }, 500);

  }

  showGraph() {
    // console.log(this.nodeProc, this.linkProc);
    this.hierarchialGraph.nodes = this.nodeProc;
    // console.log(this.hierarchialGraph.nodes)
    this.hierarchialGraph.links = this.linkProc;
  }

  onNodeClick(node) {
    // console.log(node)
  }

}
