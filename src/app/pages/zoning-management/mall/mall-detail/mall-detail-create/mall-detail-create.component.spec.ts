import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MallDetailCreateComponent } from './mall-detail-create.component';

describe('MallDetailCreateComponent', () => {
  let component: MallDetailCreateComponent;
  let fixture: ComponentFixture<MallDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MallDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MallDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
