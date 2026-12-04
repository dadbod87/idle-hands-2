-- Add the Kiln Patchwork Screen to indoor nooks without rewriting saved layouts.
alter table ih2.plots drop constraint plots_original_nooks;
alter table ih2.plots add constraint plots_original_nooks check (
  case when jsonb_typeof(placements) = 'object' then
    placements ?& array['north-west','north-middle','north-east','south-west','south-middle','south-east']
    and (placements - array['north-west','north-middle','north-east','south-west','south-middle','south-east']) = '{}'::jsonb
    and (placements->'north-west' = 'null'::jsonb or placements->>'north-west' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (placements->'north-middle' = 'null'::jsonb or placements->>'north-middle' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (placements->'north-east' = 'null'::jsonb or placements->>'north-east' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (placements->'south-west' = 'null'::jsonb or placements->>'south-west' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (placements->'south-middle' = 'null'::jsonb or placements->>'south-middle' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (placements->'south-east' = 'null'::jsonb or placements->>'south-east' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
  else false end
);

alter table ih2.plots drop constraint plots_workroom_shape;
alter table ih2.plots add constraint plots_workroom_shape check (
  case when jsonb_typeof(workroom_placements) = 'object' then
    workroom_placements ?& array['workroom-north','workroom-south']
    and (workroom_placements - array['workroom-north','workroom-south']) = '{}'::jsonb
    and (workroom_placements->'workroom-north' = 'null'::jsonb or workroom_placements->>'workroom-north' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
    and (workroom_placements->'workroom-south' = 'null'::jsonb or workroom_placements->>'workroom-south' = any(array['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot','two-person-bench','damp-boot-rack','apothecary-cabinet','workshop-timekeeper','river-reed-runner','kiln-patchwork-screen']))
  else false end
);
