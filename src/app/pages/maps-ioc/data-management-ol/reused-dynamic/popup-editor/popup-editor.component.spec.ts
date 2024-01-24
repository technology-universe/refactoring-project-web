import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupEditorDynamicComponent } from './popup-editor.component';

describe('PopupEditorComponent', () => {
  let component: PopupEditorDynamicComponent;
  let fixture: ComponentFixture<PopupEditorDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupEditorDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupEditorDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
