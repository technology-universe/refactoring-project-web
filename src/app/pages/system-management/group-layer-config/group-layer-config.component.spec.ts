import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupLayerConfigComponent } from './group-layer-config.component';

describe('GroupLayerConfigComponent', () => {
  let component: GroupLayerConfigComponent;
  let fixture: ComponentFixture<GroupLayerConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GroupLayerConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupLayerConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
