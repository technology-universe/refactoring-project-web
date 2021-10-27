import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailMechMetalComponent } from './detail-mech-metal.component';

describe('DetailMechMetalComponent', () => {
  let component: DetailMechMetalComponent;
  let fixture: ComponentFixture<DetailMechMetalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailMechMetalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailMechMetalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
