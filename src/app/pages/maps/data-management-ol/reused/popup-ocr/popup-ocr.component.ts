import { HttpResponse } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { environment } from '@env/environment';
import * as copy from 'copy-to-clipboard';
import { fabric } from 'fabric';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

interface UploadEvent {
  originalEvent: HttpResponse<any>;
  files: File[];
}

@Component({
  selector: 'popup-ocr',
  templateUrl: './popup-ocr.component.html',
  styleUrls: ['./popup-ocr.component.scss'],
})
export class PopupOCRComponent implements OnInit {
  @ViewChild('canvas', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  DRT_API_URL = environment.DRT_API_URL;

  // Canvas dimensions (can be adjusted based on needs)
  canvasWidth = 1000;
  canvasHeight = 1500; // Adjust based on maximum page height
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  listDocumentData: any[] = [];

  constructor(private _toastrService: ToastrService) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    // Set canvas dimensions
    this.canvasRef.nativeElement.width = this.canvasWidth;
    this.canvasRef.nativeElement.height = this.canvasHeight;
  }

  onUpload(event: UploadEvent) {
    const body = event.originalEvent.body;
    if (body.code !== 1) return;
    const ocrData = body.ocrData;

    this.canvasRef.nativeElement.height =
      this.canvasHeight * ocrData.num_of_pages;

    const documentCanvasJSON = {
      version: '5.3.0',
      objects: [
        ...ocrData.paragraphs
          .map((paragraph, index) =>
            paragraph.cells
              .filter((cell) => cell.type?.toLowerCase() === 'table')
              .map((cell) => ({
                type: 'rect',
                ...this.spreadBBox(Object.values(cell.bboxes)[0], index),
                stroke: '#000000',
                fill: '#00000000',
                page_id: cell.page_id,
              }))
          )
          .flat(),
        ...ocrData.phrases
          .map((phrase, index) =>
            phrase.cells.map((cell) => ({
              type: cell.type?.toLowerCase() === 'phrase' ? 'text' : cell.type,
              ...this.spreadBBox(Object.values(cell.bboxes)[0], index),
              text: cell.text,
              ...this.spreadFontStyles(cell.font_styles),
              fontSize: 20,
              fill: '#000000',
              page_id: cell.page_id,
            }))
          )
          .flat(),
      ],
    };
    const canvas = new fabric.Canvas('canvas', {
      selection: false,
    });
    canvas.loadFromJSON(documentCanvasJSON, () => {
      canvas.renderAll();

      // Optionally, loop through objects and lock movement
      canvas.getObjects().forEach((obj) => {
        obj.lockMovementX = true;
        obj.lockMovementY = true;
        obj.lockRotation = true;
        obj.lockScalingFlip = true;
        obj.lockScalingX = true;
        obj.lockScalingY = true;
        obj.lockSkewingX = true;
        obj.lockSkewingY = true;
        obj.selectable = true; // Prevents selection entirely
      });
      canvas.on('mouse:down', (opt) => {
        if (opt?.target?.type === 'text') {
          copy(opt?.target?.text);
          this._toastrService.info(
            'Thực hiện sao chép',
            'Đã sao chép "' + opt?.target?.text + '" vào bộ nhớ tạm'
          );
        }
      });
    });
  }

  spreadBBox(bbox, index) {
    return {
      left: bbox[0] * this.canvasWidth,
      top: bbox[1] * this.canvasHeight + this.canvasHeight * index,
      width: (bbox[2] - bbox[0]) * this.canvasWidth,
      height: (bbox[3] - bbox[1]) * this.canvasHeight,
    };
  }

  spreadFontStyles(fontStyles: string[]) {
    const fontStyle = fontStyles.join(',');
    const style = {
      normal: { fontWeight: 'normal', fontStyle: 'normal' },
      bold: { fontWeight: 'bold', fontStyle: 'normal' },
      italic: { fontWeight: 'normal', fontStyle: 'italic' },
      'bold,italic': { fontWeight: 'bold', fontStyle: 'italic' },
    };
    return style[fontStyle];
  }
}
