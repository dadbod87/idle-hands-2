/** Let one thumb steer while a second thumb operates a field action. */
export function allowSecondaryTouch(button:HTMLButtonElement){
  let activatingPointer:number|null=null;
  button.addEventListener('pointerdown',event=>{
    activatingPointer=null;
    if(event.pointerType!=='touch'||event.isPrimary||button.disabled)return;
    event.preventDefault();
    activatingPointer=event.pointerId;
    button.click();
  });
  button.addEventListener('click',event=>{
    // Some browsers also emit a native click for this same pointer.
    if(activatingPointer!==null&&event instanceof PointerEvent&&event.pointerId===activatingPointer){
      event.stopImmediatePropagation();
      activatingPointer=null;
    }
  },true);
}
