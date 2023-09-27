import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ICEComponent } from './industrial-cluster-ent.component';

describe('ICEComponent', () => {
  let component: ICEComponent;
  let fixture: ComponentFixture<ICEComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ICEComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ICEComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
