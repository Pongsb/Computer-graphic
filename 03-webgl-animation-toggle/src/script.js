function main() {
  // หา canvas ที่ใช้วาด WebGL
  const canvas = document.getElementById("glCanvas");

  // หา element ที่ใช้แสดงข้อความ RUN / PAUSE
  const statusText = document.getElementById("statusText");

  // ขอ WebGL rendering context จาก canvas
  const gl = canvas.getContext("webgl");

  // ถ้า browser ไม่รองรับ WebGL ให้แจ้งและหยุดโปรแกรม
  if (!gl) {
    alert("WebGL is not supported in this browser.");
    return;
  }

  function resizeCanvas() {
    // ตั้งขนาด canvas จริงให้เท่ากับขนาดหน้าต่าง
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // บอก WebGL ว่าจะวาดลงพื้นที่ขนาดเท่าไร
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  // ถ้าหน้าต่างถูก resize ให้ปรับขนาด canvas ใหม่
  window.addEventListener("resize", resizeCanvas);

  // เรียกครั้งแรกตอนเริ่มโปรแกรม
  resizeCanvas();

  // เปิด depth test เพื่อให้การซ้อนหน้าหลังของวัตถุ 3D ถูกต้อง
  gl.enable(gl.DEPTH_TEST);

  // ตั้งสีพื้นหลังเป็นสีน้ำเงิน (RGBA)
  gl.clearColor(0.0, 0.0, 1.0, 1.0);

  // -----------------------------
  // Vertex Shader
  // -----------------------------
  const vertexShaderSource = `
    // ตำแหน่ง vertex ของวัตถุ
    attribute vec3 aPosition;

    // normal ของ vertex ใช้สำหรับคำนวณแสง
    attribute vec3 aNormal;

    // matrix สำหรับ projection
    uniform mat4 uProjectionMatrix;

    // matrix รวม model + view
    uniform mat4 uModelViewMatrix;

    // matrix สำหรับแปลง normal
    uniform mat3 uNormalMatrix;

    // ส่งตำแหน่งใน view space ไป fragment shader
    varying vec3 vPosition;

    // ส่ง normal ที่แปลงแล้วไป fragment shader
    varying vec3 vNormal;

    void main() {
      // แปลงตำแหน่ง vertex ไปอยู่ใน view space
      vec4 mvPosition = uModelViewMatrix * vec4(aPosition, 1.0);

      // เก็บตำแหน่ง view-space ไว้ให้ fragment shader ใช้
      vPosition = mvPosition.xyz;

      // แปลง normal แล้ว normalize ให้เป็นเวกเตอร์หน่วย
      vNormal = normalize(uNormalMatrix * aNormal);

      // คำนวณตำแหน่งสุดท้ายบนจอ
      gl_Position = uProjectionMatrix * mvPosition;
    }
  `;

  // -----------------------------
  // Fragment Shader
  // -----------------------------
  const fragmentShaderSource = `
    precision mediump float;

    // สีของวัตถุ จะเป็นแดงตอน RUN และเขียวตอน PAUSE
    uniform vec3 uObjectColor;

    // ตำแหน่งแสงแบบ point light
    uniform vec3 uLightPosition;

    // รับค่าจาก vertex shader
    varying vec3 vPosition;
    varying vec3 vNormal;

    void main() {
      // normalize normal
      vec3 N = normalize(vNormal);

      // เวกเตอร์จาก fragment ไปยัง light
      vec3 L = normalize(uLightPosition - vPosition);

      // เวกเตอร์จาก fragment ไปยังกล้อง
      vec3 V = normalize(-vPosition);

      // half vector ใช้คำนวณ specular highlight
      vec3 H = normalize(L + V);

      // ค่า ambient คงที่
      float ambientFactor = 0.20;

      // diffuse คำนวณจาก dot(N, L)
      float diffuseFactor = max(dot(N, L), 0.0);

      // specular เริ่มต้นเป็น 0
      float specularFactor = 0.0;

      // ถ้าหน้าหันเข้าหาแสง จึงค่อยคิด specular
      if (diffuseFactor > 0.0) {
        specularFactor = 0.35 * pow(max(dot(N, H), 0.0), 32.0);
      }

      // ambient ใช้สีของวัตถุ
      vec3 ambient = ambientFactor * uObjectColor;

      // diffuse ใช้สีของวัตถุ
      vec3 diffuse = diffuseFactor * uObjectColor;

      // specular ใช้สีขาว
      vec3 specular = specularFactor * vec3(1.0, 1.0, 1.0);

      // รวมสีทั้งหมดแล้วส่งออก
      gl_FragColor = vec4(ambient + diffuse + specular, 1.0);
    }
  `;

  function createShader(glContext, type, source) {
    // สร้าง shader object
    const shader = glContext.createShader(type);

    // ใส่ source code ของ shader
    glContext.shaderSource(shader, source);

    // compile shader
    glContext.compileShader(shader);

    // ตรวจว่าคอมไพล์ผ่านหรือไม่
    if (!glContext.getShaderParameter(shader, glContext.COMPILE_STATUS)) {
      console.error("Shader compile error:", glContext.getShaderInfoLog(shader));
      glContext.deleteShader(shader);
      return null;
    }

    return shader;
  }

  function createProgram(glContext, vsSource, fsSource) {
    // สร้าง vertex shader
    const vertexShader = createShader(glContext, glContext.VERTEX_SHADER, vsSource);

    // สร้าง fragment shader
    const fragmentShader = createShader(glContext, glContext.FRAGMENT_SHADER, fsSource);

    // ถ้าตัวใดตัวหนึ่งสร้างไม่สำเร็จ ให้หยุด
    if (!vertexShader || !fragmentShader) {
      return null;
    }

    // สร้าง program
    const program = glContext.createProgram();

    // แนบ shader ทั้งสองตัวเข้ากับ program
    glContext.attachShader(program, vertexShader);
    glContext.attachShader(program, fragmentShader);

    // link program
    glContext.linkProgram(program);

    // ตรวจว่า link ผ่านหรือไม่
    if (!glContext.getProgramParameter(program, glContext.LINK_STATUS)) {
      console.error("Program link error:", glContext.getProgramInfoLog(program));
      glContext.deleteProgram(program);
      return null;
    }

    return program;
  }

  // สร้าง shader program จาก source ทั้งสองชุด
  const program = createProgram(gl, vertexShaderSource, fragmentShaderSource);

  // ถ้าสร้างโปรแกรมไม่ได้ ให้แจ้งและหยุด
  if (!program) {
    alert("Failed to create shader program. Check the browser console.");
    return;
  }

  // บอก WebGL ให้ใช้โปรแกรมนี้ในการวาด
  gl.useProgram(program);

  // -------------------------------------------------
  // Geometry ของ cube
  // cube มีด้านยาว 1.0 จึงใช้พิกัดจาก -0.5 ถึง 0.5
  // -------------------------------------------------
  const positions = new Float32Array([
    // ด้านหน้า
    -0.5, -0.5,  0.5,
     0.5, -0.5,  0.5,
     0.5,  0.5,  0.5,
    -0.5,  0.5,  0.5,

    // ด้านหลัง
    -0.5, -0.5, -0.5,
     0.5, -0.5, -0.5,
     0.5,  0.5, -0.5,
    -0.5,  0.5, -0.5
  ]);

  // -------------------------------------------------
  // สร้าง normal สำหรับ smooth shading
  // ใช้วิธี normalize เวกเตอร์ตำแหน่งของแต่ละ vertex
  // -------------------------------------------------
  const normals = new Float32Array(positions.length);

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];

    // ความยาวของเวกเตอร์
    const len = Math.hypot(x, y, z);

    // ทำให้เป็นเวกเตอร์หน่วย
    normals[i] = x / len;
    normals[i + 1] = y / len;
    normals[i + 2] = z / len;
  }

  // -------------------------------------------------
  // กำหนดการวาด cube ด้วย triangles
  // cube มี 6 หน้า แต่ละหน้า = 2 triangles
  // รวมทั้งหมด 12 triangles
  // -------------------------------------------------
  const indices = new Uint16Array([
    // front
    0, 1, 2, 0, 2, 3,

    // right
    1, 5, 6, 1, 6, 2,

    // back
    5, 4, 7, 5, 7, 6,

    // left
    4, 0, 3, 4, 3, 7,

    // top
    3, 2, 6, 3, 6, 7,

    // bottom
    4, 5, 1, 4, 1, 0
  ]);

  // -----------------------------
  // สร้าง position buffer
  // -----------------------------
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

  // -----------------------------
  // สร้าง normal buffer
  // -----------------------------
  const normalBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, normals, gl.STATIC_DRAW);

  // -----------------------------
  // สร้าง index buffer
  // -----------------------------
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  // หา location ของ attribute ใน shader
  const aPosition = gl.getAttribLocation(program, "aPosition");
  const aNormal = gl.getAttribLocation(program, "aNormal");

  // หา location ของ uniform ใน shader
  const uProjectionMatrix = gl.getUniformLocation(program, "uProjectionMatrix");
  const uModelViewMatrix = gl.getUniformLocation(program, "uModelViewMatrix");
  const uNormalMatrix = gl.getUniformLocation(program, "uNormalMatrix");
  const uObjectColor = gl.getUniformLocation(program, "uObjectColor");
  const uLightPosition = gl.getUniformLocation(program, "uLightPosition");

  // ----------------------------------------
  // บอก WebGL ว่า aPosition จะอ่านจาก positionBuffer
  // vertex ละ 3 ค่า (x, y, z)
  // ----------------------------------------
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aPosition);

  // ----------------------------------------
  // บอก WebGL ว่า aNormal จะอ่านจาก normalBuffer
  // vertex ละ 3 ค่า
  // ----------------------------------------
  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aNormal);

  // bind index buffer เพื่อใช้ตอน drawElements
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);

  // -----------------------------
  // Matrix helper functions
  // -----------------------------

  function mat4Identity() {
    // เมทริกซ์เอกลักษณ์ 4x4
    return new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
  }

  function mat4Multiply(a, b) {
    // คูณเมทริกซ์ 4x4 สองตัว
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
    // สร้าง translation matrix
    const out = mat4Identity();
    out[12] = tx;
    out[13] = ty;
    out[14] = tz;
    return out;
  }

  function mat4RotationX(rad) {
    // สร้าง rotation matrix รอบแกน X
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    return new Float32Array([
      1, 0,  0, 0,
      0, c,  s, 0,
      0, -s, c, 0,
      0, 0,  0, 1
    ]);
  }

  function mat4Perspective(fovy, aspect, near, far) {
    // สร้าง perspective projection matrix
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
    // ใช้เมทริกซ์ 4x4 แปลงจุด 3D หนึ่งจุด
    return [
      m[0] * x + m[4] * y + m[8]  * z + m[12],
      m[1] * x + m[5] * y + m[9]  * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14]
    ];
  }

  function mat3FromMat4Rotation(m) {
    // ดึงส่วน 3x3 ด้านบนซ้ายจาก mat4 มาใช้เป็น normal matrix
    // ในงานนี้ใช้ได้เพราะ transform หลักคือ translation + rotation
    return new Float32Array([
      m[0], m[1], m[2],
      m[4], m[5], m[6],
      m[8], m[9], m[10]
    ]);
  }

  // -----------------------------
  // State สำหรับ Problem 3
  // -----------------------------

  // true = RUN, false = PAUSE
  let running = true;

  // ตำแหน่งปัจจุบันของ cube ตามแกน X
  let translationX = -3.0;

  // มุมหมุนปัจจุบันรอบแกน X
  let rotationX = 0.0;

  // เวลาเฟรมก่อนหน้า ใช้หาค่า deltaTime
  let lastTime = performance.now();

  // ----------------------------------------
  // ฟัง keyboard event
  // กด Space เพื่อ toggle RUN / PAUSE
  // ----------------------------------------
  document.addEventListener("keydown", function (event) {
    if (event.code === "Space") {
      // ป้องกัน browser scroll หน้า
      event.preventDefault();

      // สลับสถานะ RUN / PAUSE
      running = !running;

      // อัปเดตข้อความบนหน้าจอ
      statusText.textContent = running ? "State: RUN" : "State: PAUSE";

      // พิมพ์สถานะลง console
      console.log(running ? "RUN" : "PAUSE");
    }
  });

  function render(now) {
    // ----------------------------------------
    // คำนวณเวลาที่ผ่านไปจากเฟรมก่อนหน้า
    // แปลงจาก millisecond เป็น second
    // ----------------------------------------
    const deltaTime = (now - lastTime) / 1000.0;

    // เก็บเวลาปัจจุบันไว้ใช้ในเฟรมถัดไป
    lastTime = now;

    // ----------------------------------------
    // อัปเดต motion เฉพาะตอน RUN
    // ถ้า PAUSE จะค้างตำแหน่งและมุมเดิม
    // ----------------------------------------
    if (running) {
      // เคลื่อนที่ตามแกน X ที่ความเร็ว 1 unit / second
      translationX += 1.0 * deltaTime;

      // หมุนรอบแกน X ที่ความเร็ว 1 radian / second
      rotationX += 1.0 * deltaTime;

      // ถ้าออกขอบขวาแล้ว ให้กลับไปเริ่มทางซ้าย
      if (translationX > 3.0) {
        translationX = -3.0;
      }
    }

    // ล้างทั้ง color buffer และ depth buffer ก่อนวาดเฟรมใหม่
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // ----------------------------------------
    // Model matrix = translation * rotation
    // ทำให้ cube หมุนตัวเองและเคลื่อนที่ไปด้วย
    // ----------------------------------------
    const modelMatrix = mat4Multiply(
      mat4Translation(translationX, 0.0, 0.0),
      mat4RotationX(rotationX)
    );

    // ----------------------------------------
    // View matrix
    // เลื่อนโลกไป -10 บน Z เพื่อให้เหมือนกล้องอยู่ห่างวัตถุ 10 หน่วย
    // ----------------------------------------
    const viewMatrix = mat4Translation(0.0, 0.0, -10.0);

    // รวม model + view
    const modelViewMatrix = mat4Multiply(viewMatrix, modelMatrix);

    // Perspective projection
    const projectionMatrix = mat4Perspective(
      Math.PI / 4,                    // FOV 45 องศา
      canvas.width / canvas.height,   // aspect ratio
      0.1,                            // near plane
      100.0                           // far plane
    );

    // สร้าง normal matrix จาก modelViewMatrix
    const normalMatrix = mat3FromMat4Rotation(modelViewMatrix);

    // ----------------------------------------
    // แสงแบบ white point light ที่ world position (0, 30, 0)
    // ต้องแปลงมาเป็น view space ให้ตรงกับ vPosition
    // ----------------------------------------
    const lightPosView = mat4TransformPoint(viewMatrix, 0.0, 30.0, 0.0);

    // ส่ง matrix ต่าง ๆ เข้า shader
    gl.uniformMatrix4fv(uProjectionMatrix, false, projectionMatrix);
    gl.uniformMatrix4fv(uModelViewMatrix, false, modelViewMatrix);
    gl.uniformMatrix3fv(uNormalMatrix, false, normalMatrix);

    // ----------------------------------------
    // Visible feedback:
    // RUN   = แดง
    // PAUSE = เขียว
    // ----------------------------------------
    if (running) {
      gl.uniform3f(uObjectColor, 1.0, 0.0, 0.0);
    } else {
      gl.uniform3f(uObjectColor, 0.0, 1.0, 0.0);
    }

    // ส่งตำแหน่งแสงเข้า shader
    gl.uniform3f(uLightPosition, lightPosView[0], lightPosView[1], lightPosView[2]);

    // วาด cube ตาม indices ทั้งหมด
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);

    // ขอให้ browser เรียก render อีกครั้งในเฟรมถัดไป
    requestAnimationFrame(render);
  }

  // เริ่ม animation loop ครั้งแรก
  requestAnimationFrame(render);
}

// เรียก main เมื่อหน้าเว็บโหลดเสร็จ
window.onload = main;