import React, { useEffect } from 'react';
import './Resume.css';

function Resume() {
  // 简单的渐显效果 (可选)
  useEffect(() => {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="resume-container">
      {/* 教育背景 */}
      <section id="education" className="section fade-in">
        <h2 className="section-title">教育背景</h2>
        <div className="section-content">
          <div className="row">
            <div className="row-main">
              <strong>合肥工业大学（双一流、211）</strong> (2023.09 -- 2027.06)<br/>
              计算机与信息学院 / 智能科学与技术 / 本科在读 (2024.09 -- 2027.06)<br/>
              机械工程学院 / 机械工程 / 大一 (2023.09 -- 2024.06)
            </div>
          </div>
          <p className="details">
            GPA：3.53 / 4.3<br/>
            专业排名：33 / 149（22%）<br/>
            CET-6：643 / CET-4：610
          </p>
        </div>
      </section>

      {/* 实验室经历 */}
      <section id="experience" className="section fade-in">
        <h2 className="section-title">实验室经历</h2>
        <div className="section-content">
          <div className="row">
            <div className="row-main">
              <strong>工程素质训练中心</strong> — 智能机器人实验室 · 视觉组 (2024.03 -- 至今)
            </div>
          </div>
          <ul className="list">
            <li>参与机器人视觉和电控开发，和机械、电气等跨专业同学合作</li>
            <li>实验室骨干，承担新生培训（60人）与招募（10人），主讲 OpenCV 课程</li>
            <li>“材料科学科研自动化计划”入驻工大学子创客空间 (2025.06)</li>
          </ul>
        </div>
      </section>

      {/* 项目经历 */}
      <section id="projects" className="section fade-in">
        <h2 className="section-title">项目经历</h2>
        <div className="section-content">
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">穿梭课堂——多Agent协同智慧教育AI系统</h3>
              <span className="project-date">2025.05 - 2026.05</span>
            </div>
            <p className="project-desc">基于Go语言并发与Qwen2.5微调的智慧教育工作流框架，实现真人行为模拟与大小模型协同。</p>
            <div className="project-tags">
              <span>Agent</span><span>工作流</span><span>LLM微调</span><span>并发控制</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">化学实验操作自动化打分系统</h3>
              <span className="project-date">2024.11 - 2025.05</span>
            </div>
            <p className="project-desc">针对透明仪器特化的二阶段检测与关键点识别，结合LSTM动作分类与XGBoost实现实时自动化评分，已部署于RK3588。</p>
            <div className="project-tags">
              <span>关键点识别</span><span>LSTM</span><span>XGBoost</span><span>端侧部署</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">智能生活垃圾分类垃圾桶</h3>
              <span className="project-date">2024.07 - 2025.04</span>
            </div>
            <p className="project-desc">自建数据集训练超轻量YOLO模型，结合树莓派与Arduino实现舵机控制与倾倒机械结构的自动垃圾分类。</p>
            <div className="project-tags">
              <span>YOLO轻量化</span><span>树莓派</span><span>Arduino</span><span>机械建模</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">基于RGB与深度图像融合的电塔机械缺陷检测系统</h3>
              <span className="project-date">2025.07 - 2026.04</span>
            </div>
            <p className="project-desc">融合RGB与MiDaS深度特征，合成像素级缺陷数据集，实现高压电塔机械缺陷的精准识别与定位。</p>
            <div className="project-tags">
              <span>特征融合</span><span>数据合成</span><span>缺陷检测</span><span>专利发明</span>
            </div>
          </div>
        </div>
      </section>

      {/* 竞赛成果 */}
      <section id="competitions" className="section fade-in">
        <h2 className="section-title">竞赛成果</h2>
        <div className="section-content">
          <div className="subsection">
            <h3>学术专利</h3>
            <div className="row">
              <div className="row-main">发明专利：《基于RGB与深度图像融合的电塔机械缺陷检测方法》（已授权，第三发明人） (2025.11 申请)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>国家级荣誉</h3>
            <div className="award-grid">
              <div>全国大学生英语竞赛 <strong>一等奖</strong> (2024.05)</div>
              <div>全国高校计算机能力挑战赛人工智能赛道 <strong>二等奖</strong> (2025.10)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>省级荣誉 <span>(均担任队长/第二位)</span></h3>
            <div className="award-grid">
              <div>安徽省大学生数学建模竞赛 <strong>一等奖</strong> (2025.05)</div>
              <div>安徽省大学生节能减排竞赛 <strong>一等奖</strong> (2025.06)</div>
              <div>安徽省大数据与人工智能竞赛 <strong>二等奖</strong> (2026.05)</div>
              <div>安徽省大学生电子设计大赛 <strong>三等奖</strong> (2025.07)</div>
              <div>安徽省工程实践与创新能力大赛 <strong>三等奖</strong> (2025.08)</div>
              <div>安徽省大学生计算机博弈大赛 <strong>三等奖</strong> (2025.10)</div>
              <div>安徽省高校物联网应用创新大赛 <strong>三等奖</strong> (2025.11)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>校级与奖学金</h3>
            <div className="award-grid">
              <div>合肥工业大学大学生创新大赛 <strong>金奖</strong> (2025.06)</div>
              <div>合肥工业大学计算机设计大赛 <strong>二等奖</strong> (2025.06)</div>
              <div>合肥工业大学 <strong>二等奖学金</strong> (2024.10)</div>
              <div>合肥工业大学 <strong>三等奖学金</strong> (2025.10)</div>
            </div>
          </div>
        </div>
      </section>

      {/* 技能与证书 */}
      <section id="skills" className="section fade-in">
        <h2 className="section-title">技能与证书</h2>
        <div className="section-content">
          <table className="skills-table">
            <tbody>
              <tr>
                <td className="skill-label">开发语言</td>
                <td>Python（深度学习）、C/C++（嵌入式开发）、Go（后端开发）</td>
              </tr>
              <tr>
                <td className="skill-label">AI 框架</td>
                <td>PyTorch、ONNX Runtime</td>
              </tr>
              <tr>
                <td className="skill-label">机械设计</td>
                <td>SOLIDWORKS、Inventor（建模 / 仿真 / 渲染）</td>
              </tr>
              <tr>
                <td className="skill-label">英语能力</td>
                <td>CET-6 643 分，能流畅阅读英文文献和口语交流翻译</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 自我评价 */}
      <section id="evaluation" className="section fade-in">
        <h2 className="section-title">自我评价</h2>
        <div className="section-content">
          <p className="evaluation">本科期间积极参与科研与学科竞赛，多次担任项目负责人，从机械工程转专业到智能科技，擅长跨专业协作。技术栈覆盖计算机视觉、深度学习、嵌入式与 Web 开发，能独立完成从算法设计到系统部署的完整流程。希望进一步深耕多模态和深度学习方向。</p>
        </div>
      </section>
      
      <footer>
        <p>&copy; {new Date().getFullYear()} 熊立言. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Resume;
