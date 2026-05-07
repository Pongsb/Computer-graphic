function main() {
  const canvas = document.querySelector("#glCanvas");
  const gl = canvas.getContext("webgl");

  if (!gl) {
    alert("WebGL is not supported in this browser.");
    return;
  }

  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.0, 0.0, 1.0, 1.0); // solid blue background

  const vertexShaderSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;

    uniform mat4 uProjectionMatrix;
    uniform mat4 uModelViewMatrix;
    uniform mat3 uNormalMatrix;

    varying vec3 vPosition;
    varying vec3 vNormal;

    void main() {
      vec4 mvPosition = uModelViewMatrix * vec4(aPosition, 1.0);
      vPosition = mvPosition.xyz;
      vNormal = normalize(uNormalMatrix * aNormal);
      gl_Position = uProjectionMatrix * mvPosition;
    }
  `;

  const fragmentShaderSource = `
    precision mediump float;

    uniform vec3 uObjectColor;
    uniform vec3 uLightPosition;

    varying vec3 vPosition;
    varying vec3 vNormal;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 L = normalize(uLightPosition - vPosition);
      vec3 V = normalize(-vPosition);
      vec3 R = reflect(-L, N);

      float ambientStrength = 0.20;
      float diffuseStrength = max(dot(N, L), 0.0);
      float specularStrength = 0.0;

      if (diffuseStrength > 0.0) {
        specularStrength = 0.35 * pow(max(dot(R, V), 0.0), 16.0);
      }

      vec3 ambient = ambientStrength * uObjectColor;
      vec3 diffuse = diffuseStrength * uObjectColor;
      vec3 specular = specularStrength * vec3(1.0, 1.0, 1.0);

      vec3 finalColor = ambient + diffuse + specular;
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `;

  function createShader(glContext, type, source) {
    const shader = glContext.createShader(type);
    glContext.shaderSource(shader, source);
    glContext.compileShader(shader);

    if (!glContext.getShaderParameter(shader, glContext.COMPILE_STATUS)) {
      console.error("Shader compile error:", glContext.getShaderInfoLog(shader));
      glContext.deleteShader(shader);
      return null;
    }

    return shader;
  }

  function createProgram(glContext, vsSource, fsSource) {
    const vertexShader = createShader(glContext, glContext.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(glContext, glContext.FRAGMENT_SHADER, fsSource);

    if (!vertexShader || !fragmentShader) {
      return null;
    }

    const program = glContext.createProgram();
    glContext.attachShader(program, vertexShader);
    glContext.attachShader(program, fragmentShader);
    glContext.linkProgram(program);

    if (!glContext.getProgramParameter(program, glContext.LINK_STATUS)) {
      console.error("Program link error:", glContext.getProgramInfoLog(program));
      glContext.deleteProgram(program);
      return null;
    }

    return program;
  }

  const program = createProgram(gl, vertexShaderSource, fragmentShaderSource);
  if (!program) {
    alert("Failed to create shader program. Check the console.");
    return;
  }

  gl.useProgram(program);

  // Cube with side length 1.0, centered at origin.
  const positions = new Float32Array([
    -0.5, -0.5,  0.5,
     0.5, -0.5,  0.5,
     0.5,  0.5,  0.5,
    -0.5,  0.5,  0.5,

    -0.5, -0.5, -0.5,
     0.5, -0.5, -0.5,
     0.5,  0.5, -0.5,
    -0.5,  0.5, -0.5
  ]);

  // Smooth-shading normals: use normalized vertex directions.
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    const length = Math.hypot(x, y, z);

    normals[i] = x / length;
    normals[i + 1] = y / length;
    normals[i + 2] = z / length;
  }

  const indices = new Uint16Array([
    0, 1, 2,  0, 2, 3,   // front
    1, 5, 6,  1, 6, 2,   // right
    5, 4, 7,  5, 7, 6,   // back
    4, 0, 3,  4, 3, 7,   // left
    3, 2, 6,  3, 6, 7,   // top
    4, 5, 1,  4, 1, 0    // bottom
  ]);

  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  const normalBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);

  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  const aPosition = gl.getAttribLocation(program, "aPosition");
  const aNormal = gl.getAttribLocation(program, "aNormal");

  const uProjectionMatrix = gl.getUniformLocation(program, "uProjectionMatrix");
  const uModelViewMatrix = gl.getUniformLocation(program, "uModelViewMatrix");
  const uNormalMatrix = gl.getUniformLocation(program, "uNormalMatrix");
  const uObjectColor = gl.getUniformLocation(program, "uObjectColor");
  const uLightPosition = gl.getUniformLocation(program, "uLightPosition");

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aPosition);

  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aNormal);

  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);

  function mat4Identity() {
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        out[col * 4 + row] =
          a[0 * 4 + row] * b[col * 4 + 0] +
          a[1 * 4 + row] * b[col * 4 + 1] +
          a[2 * 4 + row] * b[col * 4 + 2] +
          a[3 * 4 + row] * b[col * 4 + 3];
      }
    }

    return out;
  }

  function mat4Translation(tx, ty, tz) {
    const out = mat4Identity();
    out[12] = tx;
    out[13] = ty;
    out[14] = tz;
    return out;
  }

  function mat4RotationX(rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    return new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1
    ]);
  }

  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy / 2.0);
    const nf = 1.0 / (near - far);

    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0
    ]);
  }

  function mat4TransformPoint(m, x, y, z) {
    return [
      m[0] * x + m[4] * y + m[8] * z + m[12],
      m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14]
    ];
  }

  function mat3FromMat4Rotation(m) {
    // For Problem 2 we only use translation + rotation,
    // so the upper-left 3x3 is enough for normal transform.
    return new Float32Array([
      m[0], m[1], m[2],
      m[4], m[5], m[6],
      m[8], m[9], m[10]
    ]);
  }

  function render(nowMs) {
    const t = nowMs * 0.001; // seconds

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1.0 unit/second along X-axis, wrapped for visibility.
    const travelWidth = 6.0;
    const spdt = 1.0;
    const translationX = ((spdt * t) % travelWidth) - travelWidth / 2.0;

    // 1.0 radian/second rotation around X-axis.
    const spdr = 1.0;
    const rotationX = spdr * t;

    const modelMatrix = mat4Multiply(
      mat4Translation(translationX, 0.0, 0.0),
      mat4RotationX(rotationX)
    );

    // Camera 10 units away from the cube on +Z view direction.
    const viewMatrix = mat4Translation(0.0, 0.0, -10.0);
    const modelViewMatrix = mat4Multiply(viewMatrix, modelMatrix);

    const projectionMatrix = mat4Perspective(
      Math.PI / 4,
      canvas.width / canvas.height,
      0.1,
      100.0
    );

    const normalMatrix = mat3FromMat4Rotation(modelViewMatrix);

    // Light position required by the problem is (0, 30, 0) in world space.
    // Convert it into the same view space used by vPosition.
    const lightPositionView = mat4TransformPoint(viewMatrix, 0.0, 30.0, 0.0);

    gl.uniformMatrix4fv(uProjectionMatrix, false, projectionMatrix);
    gl.uniformMatrix4fv(uModelViewMatrix, false, modelViewMatrix);
    gl.uniformMatrix3fv(uNormalMatrix, false, normalMatrix);
    // Object colour
    gl.uniform3f(uObjectColor, 1.0, 0.0, 0.0); // red cube 
    gl.uniform3f(
      uLightPosition,
      lightPositionView[0],
      lightPositionView[1],
      lightPositionView[2]
    );

    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

window.onload = main;