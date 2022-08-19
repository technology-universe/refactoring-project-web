import { Component, OnInit, OnDestroy, ComponentFactoryResolver, ViewChild, Input, OnChanges } from '@angular/core'; 
import { UpdateLayerComponent } from '../update-layer/update-layer.component'
import { DynamicMenuDirective } from '../../shared/directives/dynamic-menu.directive'
import { DataMenu } from '../../shared/interface/dynamic-menu.interface'
@Component({
  selector: 'app-control-menu',
  templateUrl: './control-menu.component.html',
  styleUrls: ['./control-menu.component.scss']
})
export class ControlMenuComponent implements OnInit, OnDestroy, OnChanges {
  @Input() flagChange: boolean;
  @Input() listData: any;
  @Input() listMethod: any;
  @ViewChild(DynamicMenuDirective, {static: true}) controlMenu: DynamicMenuDirective;
  constructor(private ComponentFactoryResolver: ComponentFactoryResolver) { }
  private componentRef: any;
  ngOnInit(): void {
    this.loadComponent()
    // this.loadData()
  }

  ngOnDestroy(): void {}

  ngOnChanges(): void {
    this.loadComponent()
    // if(this.componentRef){
    //   this.loadData()
    // }
  }
  private loadComponent() {
    const componentFactory = this.ComponentFactoryResolver.resolveComponentFactory(UpdateLayerComponent)
    const viewContainerRef = this.controlMenu.viewContainerRef
    viewContainerRef.clear()
    this.componentRef = viewContainerRef.createComponent<DataMenu>(componentFactory)
    this.componentRef.instance.flagChange = this.flagChange
    this.componentRef.instance.listData = this.listData
    this.componentRef.instance.listMethod = this.listMethod
  }
}
