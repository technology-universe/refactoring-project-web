import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { environment } from '@env/environment';
import { fabric } from 'fabric';

@Component({
  selector: 'document-canvas',
  templateUrl: './document-canvas.component.html',
  styleUrls: ['./document-canvas.component.scss'],
})
export class DocumentCanvasComponent implements OnInit {
  @ViewChild('canvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() documentData: any;

  DRT_API_URL = environment.DRT_API_URL;

  // Canvas dimensions (can be adjusted based on needs)
  private canvasWidth = 1000;
  private canvasHeight = 1500; // Adjust based on maximum page height

  constructor() {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Set canvas dimensions
    this.canvasRef.nativeElement.width = this.canvasWidth;
    this.canvasRef.nativeElement.height = this.canvasHeight;

    const canvas = new fabric.Canvas('canvas', { renderOnAddRemove: true });
    console.log(this.documentData);

    if (this.documentData)
      canvas.loadFromJSON(this.documentData, function () {
        canvas.renderAll();
      });
  }
}
