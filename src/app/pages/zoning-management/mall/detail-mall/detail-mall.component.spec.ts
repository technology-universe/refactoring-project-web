import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailMallComponent } from './detail-mall.component';

describe('DetailMallComponent', () => {
  let component: DetailMallComponent;
  let fixture: ComponentFixture<DetailMallComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailMallComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailMallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
