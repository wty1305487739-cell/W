/* Procedural volumetric clouds. No images, textures, dependencies, or network requests. */
(() => {
  'use strict';

  const VERTEX = `
    attribute vec2 a_position;
    void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
  `;

  const FRAGMENT = `
    precision highp float;
    uniform vec2 u_resolution;
    uniform float u_progress;
    uniform float u_direction;
    uniform float u_time;

    // Continuous three-dimensional value noise; every sample is calculated in GLSL.
    float hash3(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }
    float valueNoise3(vec3 p) {
      vec3 cell = floor(p), f = fract(p);
      vec3 w = f * f * (3.0 - 2.0 * f);
      float a = mix(hash3(cell), hash3(cell + vec3(1.0,0.0,0.0)), w.x);
      float b = mix(hash3(cell + vec3(0.0,1.0,0.0)), hash3(cell + vec3(1.0,1.0,0.0)), w.x);
      float c = mix(hash3(cell + vec3(0.0,0.0,1.0)), hash3(cell + vec3(1.0,0.0,1.0)), w.x);
      float d = mix(hash3(cell + vec3(0.0,1.0,1.0)), hash3(cell + vec3(1.0,1.0,1.0)), w.x);
      return mix(mix(a,b,w.y), mix(c,d,w.y), w.z);
    }
    float fbm3(vec3 p) {
      return valueNoise3(p) * 0.48
           + valueNoise3(p * 2.03 + vec3(6.7,2.1,9.2)) * 0.32
           + valueNoise3(p * 4.11 + vec3(2.3,8.7,1.4)) * 0.20;
    }
    float verticalProfile(float y) {
      return smoothstep(-0.65, -0.12, y) * (1.0 - smoothstep(1.15, 2.5, y));
    }
    vec3 cloudPoint(vec3 p) {
      return p * vec3(1.05,0.90,1.05) + vec3(0.018*u_time,0.0,-0.01*u_time);
    }
    float density(vec3 p) {
      float profile = verticalProfile(p.y);
      if (profile < 0.001) return 0.0;
      float form = fbm3(cloudPoint(p));
      // The vertical modulation rounds cloud tops instead of creating a fog slab.
      float threshold = 0.47 + 0.07 * smoothstep(0.4, 2.35, p.y);
      // A sharper, rounded density shoulder gives visible cloud edges instead of diffuse fog.
      float body = smoothstep(threshold,threshold+0.17,form);
      return body * 1.55 * profile;
    }
    float lightDensity(vec3 p) {
      // A coarser light-space sample preserves a visible sunward edge at low GPU cost.
      float profile = verticalProfile(p.y);
      float form = valueNoise3(cloudPoint(p));
      return max(form - 0.45, 0.0) * 4.5 * profile;
    }

    void main() {
      float progress = clamp(u_progress,0.0,1.0);
      float envelope = smoothstep(0.0,0.13,progress) * (1.0-smoothstep(0.84,1.0,progress));
      if (envelope < 0.001) { gl_FragColor=vec4(0.0); return; }
      vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
      float travel = progress * progress * (3.0-2.0*progress);
      float path = u_direction > 0.0 ? travel : 1.0-travel;
      vec3 origin = vec3(mix(-0.75,0.65,path), mix(5.3,-2.5,path), mix(-0.8,0.4,path));
      // Canonical downward-facing camera; returning reverses progress without flipping this view.
      vec3 ray = normalize(vec3(uv.x*0.90, -1.22*u_direction, uv.y*0.90));
      float slabA = (-0.65-origin.y)/ray.y;
      float slabB = (2.5-origin.y)/ray.y;
      float nearT = max(min(slabA,slabB),0.035);
      float farT = min(max(slabA,slabB),8.3);
      if (farT <= nearT) { gl_FragColor=vec4(0.0); return; }

      const int STEPS = 36;
      float stepLength = (farT-nearT)/float(STEPS);
      float jitter = hash3(vec3(gl_FragCoord.xy,17.0));
      float distanceT = nearT+stepLength*jitter;
      vec3 sun = normalize(vec3(-0.55,0.78,0.30));
      float cosine = dot(ray,sun);
      float phase = 0.65 + 0.35*pow(max(cosine,0.0),4.0);
      vec3 radiance = vec3(0.0);
      float opacity = 0.0;

      for (int i=0;i<STEPS;i++) {
        if (opacity > 0.985) break;
        vec3 p = origin+ray*distanceT;
        float amount = density(p)*envelope;
        if (amount > 0.002) {
          float lightBlock = lightDensity(p+sun*0.55);
          float visibility = exp(-lightBlock*2.15);
          float topLight = smoothstep(-0.65,2.5,p.y);
          vec3 ambient = mix(vec3(0.14,0.19,0.25),vec3(0.42,0.50,0.58),topLight);
          vec3 sunlight = vec3(1.0,0.94,0.81)*visibility*(0.64+phase*0.34);
          float rim = clamp((amount-lightBlock)*1.9,0.0,0.6);
          vec3 illuminated = ambient+sunlight+vec3(0.27,0.23,0.15)*rim;
          float sampleAlpha = 1.0-exp(-amount*stepLength*3.3);
          float weight = (1.0-opacity)*sampleAlpha;
          radiance += illuminated*weight;
          opacity += weight;
        }
        distanceT += stepLength;
      }
      // WebGL context is not premultiplied, so return straight RGB with cloud alpha.
      vec3 color = radiance/max(opacity,0.0001);
      // Roll off bright sunlight instead of clipping billows into flat white patches.
      color = vec3(1.0)-exp(-color*1.65);
      gl_FragColor = vec4(color,opacity);
    }
  `;

  function create(canvas) {
    let gl=null,program=null,buffer=null,uniforms=null,frame=0,startedAt=0,direction=1;
    let quality=0.72,frameCount=0,frameTotal=0,lastFrame=0,lastMetrics=0;
    const api={ready:false,progress:0,running:false,duration:12000,fps:0,elapsedSeconds:0,start,stop,resize,render};
    if (!canvas || typeof canvas.getContext !== 'function') return api;

    function metrics(phase) {
      if(!canvas.dataset)return;
      if(phase)canvas.dataset.rendererPhase=phase;
      canvas.dataset.rendererProgress=api.progress.toFixed(3);
      canvas.dataset.rendererFps=api.fps.toFixed(1);
      canvas.dataset.rendererTime=(api.progress*12).toFixed(3);
      // Short aliases keep QA selectors convenient without exposing mutable renderer controls.
      canvas.dataset.progress=canvas.dataset.rendererProgress;
      canvas.dataset.fps=canvas.dataset.rendererFps;
    }
    metrics('initializing');

    function clear() {
      try { if(gl&&!gl.isContextLost()){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);} } catch (_) {}
    }
    function stop() {
      if(frame) cancelAnimationFrame(frame);
      frame=0;api.running=false;clear();metrics(api.ready?'idle':'unavailable');
    }
    function compile(type,source) {
      const shader=gl.createShader(type);
      if(!shader) throw new Error('Shader unavailable');
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw new Error('Cloud shader compilation failed');}
      return shader;
    }
    function initialize() {
      let vertex=null,fragment=null;
      try {
        if(program)gl.deleteProgram(program);
        if(buffer)gl.deleteBuffer(buffer);
        const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
        const source=precision&&precision.precision>0?FRAGMENT:FRAGMENT.replace('precision highp float;','precision mediump float;');
        vertex=compile(gl.VERTEX_SHADER,VERTEX);fragment=compile(gl.FRAGMENT_SHADER,source);
        program=gl.createProgram();
        if(!program)throw new Error('Program unavailable');
        gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Cloud program linking failed');
        gl.deleteShader(vertex);gl.deleteShader(fragment);vertex=null;fragment=null;
        buffer=gl.createBuffer();if(!buffer)throw new Error('Buffer unavailable');
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
        gl.useProgram(program);
        const position=gl.getAttribLocation(program,'a_position');
        gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
        uniforms={resolution:gl.getUniformLocation(program,'u_resolution'),progress:gl.getUniformLocation(program,'u_progress'),direction:gl.getUniformLocation(program,'u_direction'),time:gl.getUniformLocation(program,'u_time')};
        gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
        api.ready=true;resize();clear();metrics('ready');
      } catch (_) {
        if(vertex)gl.deleteShader(vertex);if(fragment)gl.deleteShader(fragment);
        if(program)gl.deleteProgram(program);if(buffer)gl.deleteBuffer(buffer);
        program=null;buffer=null;api.ready=false;stop();
      }
    }
    function resize() {
      if(!gl||!api.ready||gl.isContextLost())return;
      try {
        const width=Math.max(1,canvas.clientWidth||window.innerWidth||720);
        const height=Math.max(1,canvas.clientHeight||window.innerHeight||420);
        const fit=Math.min(1,720/width,420/height)*quality;
        const targetW=Math.max(2,Math.floor(width*fit/2)*2);
        const targetH=Math.max(2,Math.floor(height*fit/2)*2);
        if(canvas.width!==targetW||canvas.height!==targetH){canvas.width=targetW;canvas.height=targetH;}
        gl.viewport(0,0,canvas.width,canvas.height);
      }catch(_){api.ready=false;stop();}
    }
    function paint(progress,elapsedSeconds,now) {
      if(!api.ready||!gl||gl.isContextLost())return false;
      try {
        const supplied=Number(progress),p=Number.isFinite(supplied)?Math.min(1,Math.max(0,supplied)):0;
        const change=p-api.progress;
        const phase=change>0.000001?'entering':change< -0.000001?'returning':'rendering';
        if(!api.running){lastFrame=0;frameCount=0;frameTotal=0;lastMetrics=0;api.fps=0;}
        api.progress=p;api.running=true;
        api.elapsedSeconds=Number.isFinite(Number(elapsedSeconds))?Number(elapsedSeconds):0;
        // Keep the shader usable on integrated GPUs by adapting only its internal resolution.
        if(lastFrame){frameTotal+=Math.max(0,now-lastFrame);frameCount++;}
        lastFrame=now;
        if(frameCount>=16){
          const average=frameTotal/frameCount;
          api.fps=1000/Math.max(average,1);
          // Begin conservatively and never increase cost during a shot: no resolution hunting.
          if(average>35&&quality>0.46){quality=Math.max(0.46,quality*0.86);resize();}
          frameCount=0;frameTotal=0;
        }
        // Resizing is done before drawing, avoiding a cleared blank frame during quality changes.
        gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
        gl.uniform1f(uniforms.progress,p);
        gl.uniform1f(uniforms.direction,1);
        // Progress completely determines the cloud field. Reverse progress replays identical frames.
        gl.uniform1f(uniforms.time,p*12);
        gl.drawArrays(gl.TRIANGLES,0,6);
        if(now-lastMetrics>=120){metrics(phase);lastMetrics=now;}
        return true;
      } catch (_) {api.ready=false;stop();return false;}
    }
    /** Host-driven rendering: no RAF is scheduled, and elapsedSeconds never changes the cloud field. */
    function render(progress,elapsedSeconds=0) {
      if(frame){cancelAnimationFrame(frame);frame=0;}
      return paint(progress,elapsedSeconds,performance.now());
    }
    function draw(now) {
      frame=0;
      if(!api.running||!api.ready)return;
      const elapsed=Math.max(0,now-startedAt),fraction=Math.min(1,elapsed/api.duration);
      if(!paint(direction===1?fraction:1-fraction,elapsed/1000,now))return;
      if(fraction<1)frame=requestAnimationFrame(draw);
      else{api.running=false;clear();metrics('complete');}
    }
    function start(value='in',durationMs=12000) {
      stop();if(!api.ready)return;
      const requested=Number(durationMs);
      api.duration=Number.isFinite(requested)&&requested>0?Math.max(500,Math.min(60000,requested)):12000;
      direction=value==='out'?-1:1;api.progress=direction===1?0:1;api.running=true;
      startedAt=performance.now();lastFrame=0;frameCount=0;frameTotal=0;lastMetrics=0;api.fps=0;
      metrics(direction===1?'entering':'returning');
      resize();frame=requestAnimationFrame(draw);
    }
    try {
      gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
      if(!gl){metrics('unavailable');return api;}
      canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();api.ready=false;stop();metrics('context-lost');});
      canvas.addEventListener('webglcontextrestored',()=>{stop();initialize();});
      initialize();
    } catch (_) {api.ready=false;stop();}
    return api;
  }
  window.CloudVolume={create};
})();
