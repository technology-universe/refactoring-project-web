import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailLayerModalComponent } from './detail-layer-modal.component';

describe('DetailLayerModalComponent', () => {
  let component: DetailLayerModalComponent;
  let fixture: ComponentFixture<DetailLayerModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailLayerModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailLayerModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
