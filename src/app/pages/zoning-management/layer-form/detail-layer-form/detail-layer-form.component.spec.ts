import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailLayerFormComponent } from './detail-layer-form.component';

describe('DetailLayerFormComponent', () => {
  let component: DetailLayerFormComponent;
  let fixture: ComponentFixture<DetailLayerFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailLayerFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailLayerFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
