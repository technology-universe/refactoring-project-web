import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphDocComponent } from './graph-doc.component';

describe('GraphDocComponent', () => {
  let component: GraphDocComponent;
  let fixture: ComponentFixture<GraphDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GraphDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
