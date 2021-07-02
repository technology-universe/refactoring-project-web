import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProvideInforComponent } from './provide-infor.component';

describe('ProvideInforComponent', () => {
  let component: ProvideInforComponent;
  let fixture: ComponentFixture<ProvideInforComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProvideInforComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ProvideInforComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
