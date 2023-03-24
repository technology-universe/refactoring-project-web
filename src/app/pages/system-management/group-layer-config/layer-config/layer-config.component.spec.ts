import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LayerConfigComponent } from './layer-config.component';

describe('GroupConfigComponent', () => {
  let component: LayerConfigComponent;
  let fixture: ComponentFixture<LayerConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LayerConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayerConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
