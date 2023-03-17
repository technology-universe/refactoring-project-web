import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateLayerModalComponent } from './create-layer-modal.component';

describe('CreateLayerModalComponent', () => {
  let component: CreateLayerModalComponent;
  let fixture: ComponentFixture<CreateLayerModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateLayerModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateLayerModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
