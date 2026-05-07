var gl;
var shaderProgram;
var pMatrix = mat4.create();
var lastTime = 0;
var globalSpinAngle = 0.0;
var orbitAngle = 0.0;

// Global State
var globalSettings = {
  cameraMode: 'presentation',
  useTexture: false,
  textureMode: 'galvanized',
  useFog: false,
  autoSpin: false, // ตั้งเป็นปิดอัตโนมัติเพื่อให้เป็น Baseline
  autoBob: false
};

var textureCatalog = { red: null, galvanized: null, checker: null };

var lights = [
  { worldPosition: vec3.create([16.0, 14.0, 16.0]), color: [1.0, 1.0, 1.0], enabled: true },
  { worldPosition: vec3.create([-16.0, 11.0, 10.0]), color: [0.78, 0.90, 1.0], enabled: true } // ให้ Light 2 ติดแต่เริ่มเพื่อให้ครบเงื่อนไข 2 ดวง
];

var sceneObjects = [
  {
    name: 'Object 0', modelFile: 'Kangaroo.json', model: null,
    translation: vec3.create([-7.0, 0.0, 0.0]), rotation: vec3.create([0.0, 0.0, 0.0]),
    scale: vec3.create([1.2, 1.2, 1.2]), shear: vec3.create([0.0, 0.0, 0.0]),
    shadingMode: 0, drawMode: 4,
    useClipping: false, clipAxis: 0, clipPlane: 10.0
  },
  {
    name: 'Object 1', modelFile: 'Teapot.json', model: null,
    translation: vec3.create([0.0, -1.0, 0.0]), rotation: vec3.create([0.0, 0.0, 0.0]),
    scale: vec3.create([1.2, 1.2, 1.2]), shear: vec3.create([0.0, 0.0, 0.0]),
    shadingMode: 1, drawMode: 4,
    useClipping: false, clipAxis: 0, clipPlane: 10.0
  },
  {
    name: 'Object 2', modelFile: 'Mercedes.json', model: null,
    translation: vec3.create([7.0, 0.0, 0.0]), rotation: vec3.create([0.0, 0.0, 0.0]),
    scale: vec3.create([1.2, 1.2, 1.2]), shear: vec3.create([0.0, 0.0, 0.0]),
    shadingMode: 2, drawMode: 4,
    useClipping: false, clipAxis: 0, clipPlane: 10.0
  }
];

function initGL(canvas) {
  try {
    gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    gl.viewportWidth = canvas.width;
    gl.viewportHeight = canvas.height;
    gl.getExtension('OES_standard_derivatives');
  } catch (e) {}
}

function getShader(glContext, id) {
  var shaderScript = document.getElementById(id);
  var shaderSource = '';
  var k = shaderScript.firstChild;
  while (k) { if (k.nodeType === 3) shaderSource += k.textContent; k = k.nextSibling; }
  var shader = shaderScript.type === 'fragment' ? glContext.createShader(glContext.FRAGMENT_SHADER) : glContext.createShader(glContext.VERTEX_SHADER);
  glContext.shaderSource(shader, shaderSource);
  glContext.compileShader(shader);
  return shader;
}

function initShaders() {
  shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, getShader(gl, 'vertexShader'));
  gl.attachShader(shaderProgram, getShader(gl, 'fragmentShader'));
  gl.linkProgram(shaderProgram);
  gl.useProgram(shaderProgram);

  shaderProgram.vertexPositionAttribute = gl.getAttribLocation(shaderProgram, 'aVertexPosition');
  shaderProgram.vertexFrontColorAttribute = gl.getAttribLocation(shaderProgram, 'aFrontColor');
  shaderProgram.vertexNormalAttribute = gl.getAttribLocation(shaderProgram, 'aVertexNormal');
  shaderProgram.vertexTexCoordAttribute = gl.getAttribLocation(shaderProgram, 'aVertexTexCoord');
  gl.enableVertexAttribArray(shaderProgram.vertexPositionAttribute);
  gl.enableVertexAttribArray(shaderProgram.vertexFrontColorAttribute);
  gl.enableVertexAttribArray(shaderProgram.vertexNormalAttribute);
  gl.enableVertexAttribArray(shaderProgram.vertexTexCoordAttribute);

  shaderProgram.pMatrixUniform = gl.getUniformLocation(shaderProgram, 'uPMatrix');
  shaderProgram.mvMatrixUniform = gl.getUniformLocation(shaderProgram, 'uMVMatrix');
  shaderProgram.modelMatrixUniform = gl.getUniformLocation(shaderProgram, 'uModelMatrix');
  shaderProgram.nMatrixUniform = gl.getUniformLocation(shaderProgram, 'uNMatrix');

  shaderProgram.shadingModeUniform = gl.getUniformLocation(shaderProgram, 'uShadingMode');
  shaderProgram.useClippingUniform = gl.getUniformLocation(shaderProgram, 'uUseClipping');
  shaderProgram.clipAxisUniform = gl.getUniformLocation(shaderProgram, 'uClipAxis');
  shaderProgram.clipPlaneUniform = gl.getUniformLocation(shaderProgram, 'uClipPlane');
  shaderProgram.useFogUniform = gl.getUniformLocation(shaderProgram, 'uUseFog');
  shaderProgram.fogColorUniform = gl.getUniformLocation(shaderProgram, 'uFogColor');
  shaderProgram.fogNearUniform = gl.getUniformLocation(shaderProgram, 'uFogNear');
  shaderProgram.fogFarUniform = gl.getUniformLocation(shaderProgram, 'uFogFar');
  shaderProgram.useTextureUniform = gl.getUniformLocation(shaderProgram, 'uUseTexture');
  shaderProgram.samplerUniform = gl.getUniformLocation(shaderProgram, 'uSampler');

  shaderProgram.lightPos0Uniform = gl.getUniformLocation(shaderProgram, 'uLightPos0');
  shaderProgram.lightPos1Uniform = gl.getUniformLocation(shaderProgram, 'uLightPos1');
  shaderProgram.lightColor0Uniform = gl.getUniformLocation(shaderProgram, 'uLightColor0');
  shaderProgram.lightColor1Uniform = gl.getUniformLocation(shaderProgram, 'uLightColor1');
  shaderProgram.lightEnabled0Uniform = gl.getUniformLocation(shaderProgram, 'uLightEnabled0');
  shaderProgram.lightEnabled1Uniform = gl.getUniformLocation(shaderProgram, 'uLightEnabled1');
}

function loadTexture(name, url) {
  var image = new Image();
  image.onload = function() {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    textureCatalog[name] = tex;
  };
  image.src = url;
}

function loadAllTextures() {
  loadTexture('red', '../assets/textures/red.jpg');
  loadTexture('galvanized', '../assets/textures/galvanizedTexture.jpg');
  var canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256;
  var ctx = canvas.getContext('2d');
  for (var y = 0; y < 256; y += 32) {
    for (var x = 0; x < 256; x += 32) {
      ctx.fillStyle = ((x / 32) + (y / 32)) % 2 === 0 ? '#ffffff' : '#000000';
      ctx.fillRect(x, y, 32, 32);
    }
  }
  var tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  textureCatalog.checker = tex;
}

function normalizePositions(positions) {
  var minX = Infinity, minY = Infinity, minZ = Infinity;
  var maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (var i = 0; i < positions.length; i += 3) {
    var x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  var centerX = (minX + maxX) * 0.5, centerZ = (minZ + maxZ) * 0.5;
  var spanX = maxX - minX, spanY = maxY - minY, spanZ = maxZ - minZ;
  var maxSpan = Math.max(spanX, Math.max(spanY, spanZ));
  if (maxSpan < 0.000001) maxSpan = 1.0;
  var normScale = 6.0 / maxSpan;

  var normalized = [];
  for (var j = 0; j < positions.length; j += 3) {
    normalized.push((positions[j] - centerX) * normScale);
    normalized.push((positions[j + 1] - minY) * normScale);
    normalized.push((positions[j + 2] - centerZ) * normScale);
  }
  return normalized;
}

function generateTexCoords(positions) {
  var uv = [];
  for (var i = 0; i < positions.length; i += 3) {
    uv.push(positions[i] / 6.0 + 0.5);
    uv.push(positions[i+2] / 6.0 + 0.5);
  }
  return uv;
}

function createModelBuffers(modelData) {
  var normalized = normalizePositions(modelData.vertexPositions);
  var texCoords = modelData.vertexTextureCoords || generateTexCoords(normalized);
  var model = {};
  
  model.positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, model.positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normalized), gl.STATIC_DRAW);
  model.positionBuffer.itemSize = 3; model.positionBuffer.numItems = normalized.length / 3;

  model.normalBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, model.normalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(modelData.vertexNormals), gl.STATIC_DRAW);
  model.normalBuffer.itemSize = 3;

  model.colorBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, model.colorBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(modelData.vertexFrontcolors), gl.STATIC_DRAW);
  model.colorBuffer.itemSize = 3;

  model.texCoordBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, model.texCoordBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);
  model.texCoordBuffer.itemSize = 2;

  return model;
}

function loadJSONModel(url, objIndex) {
  var request = new XMLHttpRequest();
  request.open('GET', '../assets/model/' + url, true);
  request.onreadystatechange = function () {
    if (request.readyState === 4 && (request.status === 200 || request.status === 0)) {
      sceneObjects[objIndex].model = createModelBuffers(JSON.parse(request.responseText));
    }
  };
  request.send();
}

function updateGlobalSettings() {
  globalSettings.cameraMode = document.getElementById('cameraMode').value;
  
  // ตรวจสอบว่ามี UI ของโบนัสอยู่หรือไม่ (ถ้าโดนซ่อนด้วย Comment จะเป็น null)
  var texEl = document.getElementById('useTexture');
  if (texEl) {
    globalSettings.useTexture = texEl.checked;
    globalSettings.textureMode = document.getElementById('textureMode').value;
    globalSettings.useFog = document.getElementById('useFog').checked;
    globalSettings.autoSpin = document.getElementById('autoSpin').checked;
    globalSettings.autoBob = document.getElementById('autoBob').checked;
  } else {
    // ปิดโบนัสอัตโนมัติถ้า UI ถูกซ่อนไว้
    globalSettings.useTexture = false;
    globalSettings.useFog = false;
    globalSettings.autoSpin = false;
    globalSettings.autoBob = false;
  }
}

function updateObjectState(index) {
  var obj = sceneObjects[index];
  var selectedModel = document.getElementById('model' + index).value;
  if (obj.modelFile !== selectedModel) {
    obj.modelFile = selectedModel;
    loadJSONModel(selectedModel, index);
  }
  
  obj.drawMode = parseInt(document.getElementById('drawMode' + index).value, 10);
  obj.shadingMode = parseInt(document.getElementById('shading' + index).value, 10);
  
  // อัปเดตค่า Translate แยก 3 แกน
  obj.translation = [
    parseFloat(document.getElementById('transX' + index).value),
    parseFloat(document.getElementById('transY' + index).value),
    parseFloat(document.getElementById('transZ' + index).value)
  ];

  // อัปเดตค่า Rotate แยก 3 แกน
  obj.rotation = [
    parseFloat(document.getElementById('rotX' + index).value),
    parseFloat(document.getElementById('rotY' + index).value),
    parseFloat(document.getElementById('rotZ' + index).value)
  ];
  
  var size = parseFloat(document.getElementById('size' + index).value) / 10.0;
  obj.scale = [size, size, size];
  
  obj.shear = [
    parseFloat(document.getElementById('shearX' + index).value) / 10.0,
    parseFloat(document.getElementById('shearY' + index).value) / 10.0,
    parseFloat(document.getElementById('shearZ' + index).value) / 10.0
  ];

  obj.useClipping = document.getElementById('useClipping' + index).checked;
  obj.clipAxis = parseInt(document.getElementById('clipAxis' + index).value, 10);
  obj.clipPlane = parseFloat(document.getElementById('clipPlane' + index).value);
}

function updateLightsState() {
  lights[0].enabled = document.getElementById('light1_enabled').checked;
  lights[0].worldPosition = [parseFloat(document.getElementById('light1_x').value), parseFloat(document.getElementById('light1_y').value), parseFloat(document.getElementById('light1_z').value)];
  lights[0].color = [parseFloat(document.getElementById('light1_r').value)/255, parseFloat(document.getElementById('light1_g').value)/255, parseFloat(document.getElementById('light1_b').value)/255];
  
  lights[1].enabled = document.getElementById('light2_enabled').checked;
  lights[1].worldPosition = [parseFloat(document.getElementById('light2_x').value), parseFloat(document.getElementById('light2_y').value), parseFloat(document.getElementById('light2_z').value)];
  lights[1].color = [parseFloat(document.getElementById('light2_r').value)/255, parseFloat(document.getElementById('light2_g').value)/255, parseFloat(document.getElementById('light2_b').value)/255];
}

function buildShearMatrix(shearVec) {
  var m = mat4.create(); mat4.identity(m);
  m[4] = shearVec[0]; 
  m[8] = shearVec[1]; 
  m[9] = shearVec[2]; 
  return m;
}

function degToRad(degrees) {
  return degrees * Math.PI / 180.0;
}

function getViewMatrix() {
  var viewMatrix = mat4.create();
  var eye, target = [0, 0, 0], up = [0, 1, 0];
  switch(globalSettings.cameraMode) {
    case 'front': eye = [0.0, 4.0, 20.0]; break;
    case 'top': eye = [0.0, 25.0, 0.1]; up = [0, 0, -1]; break;
    case 'isometric': eye = [16.0, 12.0, 16.0]; break;
    case 'orbit': eye = [Math.sin(orbitAngle) * 22.0, 8.0, Math.cos(orbitAngle) * 22.0]; break;
    default: eye = [0.0, 4.0, 22.0]; break;
  }
  mat4.lookAt(eye, target, up, viewMatrix);
  return viewMatrix;
}

function drawOneObject(obj, viewMatrix, elapsedSeconds) {
  if (!obj.model) return;
  var modelMatrix = mat4.create(); mat4.identity(modelMatrix);
  
  // ลำดับการคำนวณ Transformation: Translate -> Rotate -> Shear -> Scale
  var posY = obj.translation[1];
  if (globalSettings.autoBob) posY += 1.5 * Math.sin(elapsedSeconds * 2.0 + obj.translation[0]);
  
  mat4.translate(modelMatrix, [obj.translation[0], posY, obj.translation[2]]);
  
  mat4.rotate(modelMatrix, degToRad(obj.rotation[0]), [1, 0, 0]); // หมุนแกน X
  mat4.rotate(modelMatrix, degToRad(obj.rotation[1]), [0, 1, 0]); // หมุนแกน Y
  mat4.rotate(modelMatrix, degToRad(obj.rotation[2]), [0, 0, 1]); // หมุนแกน Z
  
  if (globalSettings.autoSpin) mat4.rotate(modelMatrix, globalSpinAngle, [0, 1, 0]);
  
  mat4.multiply(modelMatrix, buildShearMatrix(obj.shear));
  mat4.scale(modelMatrix, obj.scale);

  var mvMatrix = mat4.create();
  mat4.set(viewMatrix, mvMatrix);
  mat4.multiply(mvMatrix, modelMatrix);

  var nMatrix = mat3.create();
  mat4.toInverseMat3(mvMatrix, nMatrix);
  mat3.transpose(nMatrix);

  gl.uniformMatrix4fv(shaderProgram.modelMatrixUniform, false, modelMatrix);
  gl.uniformMatrix4fv(shaderProgram.mvMatrixUniform, false, mvMatrix);
  gl.uniformMatrix3fv(shaderProgram.nMatrixUniform, false, nMatrix);
  gl.uniform1i(shaderProgram.shadingModeUniform, obj.shadingMode);
  
  gl.uniform1i(shaderProgram.useClippingUniform, obj.useClipping ? 1 : 0);
  gl.uniform1i(shaderProgram.clipAxisUniform, obj.clipAxis);
  gl.uniform1f(shaderProgram.clipPlaneUniform, obj.clipPlane);

  gl.bindBuffer(gl.ARRAY_BUFFER, obj.model.positionBuffer);
  gl.vertexAttribPointer(shaderProgram.vertexPositionAttribute, obj.model.positionBuffer.itemSize, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, obj.model.colorBuffer);
  gl.vertexAttribPointer(shaderProgram.vertexFrontColorAttribute, obj.model.colorBuffer.itemSize, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, obj.model.normalBuffer);
  gl.vertexAttribPointer(shaderProgram.vertexNormalAttribute, obj.model.normalBuffer.itemSize, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, obj.model.texCoordBuffer);
  gl.vertexAttribPointer(shaderProgram.vertexTexCoordAttribute, obj.model.texCoordBuffer.itemSize, gl.FLOAT, false, 0, 0);

  gl.drawArrays(obj.drawMode, 0, obj.model.positionBuffer.numItems);
}

function drawScene(elapsedSeconds) {
  gl.viewport(0, 0, gl.viewportWidth, gl.viewportHeight);
  gl.clearColor(0.05, 0.10, 0.15, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  mat4.perspective(40, gl.viewportWidth / gl.viewportHeight, 0.1, 200.0, pMatrix);
  gl.uniformMatrix4fv(shaderProgram.pMatrixUniform, false, pMatrix);

  var viewMatrix = getViewMatrix();

  gl.uniform1i(shaderProgram.useFogUniform, globalSettings.useFog ? 1 : 0);
  gl.uniform3fv(shaderProgram.fogColorUniform, [0.05, 0.10, 0.15]);
  gl.uniform1f(shaderProgram.fogNearUniform, 15.0);
  gl.uniform1f(shaderProgram.fogFarUniform, 40.0);
  gl.uniform1i(shaderProgram.useTextureUniform, globalSettings.useTexture ? 1 : 0);
  
  if (globalSettings.useTexture && textureCatalog[globalSettings.textureMode]) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textureCatalog[globalSettings.textureMode]);
    gl.uniform1i(shaderProgram.samplerUniform, 0);
  }

  var l0View = vec3.create(); mat4.multiplyVec3(viewMatrix, lights[0].worldPosition, l0View);
  var l1View = vec3.create(); mat4.multiplyVec3(viewMatrix, lights[1].worldPosition, l1View);
  
  gl.uniform3fv(shaderProgram.lightPos0Uniform, l0View);
  gl.uniform3fv(shaderProgram.lightPos1Uniform, l1View);
  gl.uniform3fv(shaderProgram.lightColor0Uniform, lights[0].color);
  gl.uniform3fv(shaderProgram.lightColor1Uniform, lights[1].color);
  gl.uniform1f(shaderProgram.lightEnabled0Uniform, lights[0].enabled ? 1.0 : 0.0);
  gl.uniform1f(shaderProgram.lightEnabled1Uniform, lights[1].enabled ? 1.0 : 0.0);

  for (var i = 0; i < sceneObjects.length; i++) drawOneObject(sceneObjects[i], viewMatrix, elapsedSeconds);
}

function tick() {
  requestAnimFrame(tick);
  var timeNow = new Date().getTime();
  var dt = lastTime !== 0 ? (timeNow - lastTime) / 1000.0 : 0;
  globalSpinAngle += dt * 1.5;
  orbitAngle += dt * 0.5;
  lastTime = timeNow;
  drawScene(timeNow / 1000.0);
}

function webGLStart() {
  initGL(document.getElementById('ICG-canvas'));
  initShaders();
  gl.enable(gl.DEPTH_TEST);
  
  loadAllTextures();
  updateGlobalSettings();
  updateObjectState(0); updateObjectState(1); updateObjectState(2);
  updateLightsState();
  
  loadJSONModel(sceneObjects[0].modelFile, 0);
  loadJSONModel(sceneObjects[1].modelFile, 1);
  loadJSONModel(sceneObjects[2].modelFile, 2);

  tick();
}