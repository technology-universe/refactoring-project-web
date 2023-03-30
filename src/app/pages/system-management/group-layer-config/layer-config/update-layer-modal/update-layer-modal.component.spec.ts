import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateLayerModalComponent } from './update-layer-modal.component';

describe('UpdateLayerModalComponent', () => {
  let component: UpdateLayerModalComponent;
  let fixture: ComponentFixture<UpdateLayerModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateLayerModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateLayerModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
