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
          <div className="row timeline-row">
            <div className="row-main">
              <strong>合肥工业大学（双一流、211）</strong>
              <div className="education-meta">
                <div className="education-meta-row">
                  <span>计算机与信息学院</span>
                  <span>智能科学与技术</span>
                  <span>本科在读</span>
                </div>
                <div className="education-meta-row">
                  <span>机械工程学院</span>
                  <span>机械工程</span>
                  <span>大一</span>
                </div>
              </div>
            </div>
            <span className="timeline-date">2023.09 -- 2027.06</span>
          </div>
          <p className="details">
            GPA：3.54 / 4.3<br/>
            排名：31 / 149（21%）<br/>
            六级：643 分
          </p>
        </div>
      </section>

      {/* 实验室经历 */}
      <section id="experience" className="section fade-in">
        <h2 className="section-title">实验室经历</h2>
        <div className="section-content">
          <div className="row timeline-row">
            <div className="row-main">
              <strong>工程素质训练中心</strong> — 智能机器人实验室 · 视觉组
            </div>
            <span className="timeline-date">2024.03 -- 至今</span>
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
              <h3 className="project-name">多Agent角色扮演和工作流平台</h3>
              <span className="project-date">2025.05 - 2026.05</span>
            </div>
            <p className="project-desc">基于Go语言并发think-speak流水线和倒排记忆，模拟真人行为。以及用户可快速自定义的工作流平台。</p>
            <div className="project-tags">
              <span>多Agent</span><span>工作流</span><span>并发控制</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">化学实验操作自动化打分系统</h3>
              <span className="project-date">2024.11 - 2025.05</span>
            </div>
            <p className="project-desc">针对透明仪器特化的二阶段检测与关键点识别，结合LSTM分类与XGBoost实现实时自动化评分。</p>
            <div className="project-tags">
              <span>关键点检测</span><span>LSTM</span><span>XGBoost</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">智能生活垃圾分类垃圾桶</h3>
              <span className="project-date">2024.07 - 2025.04</span>
            </div>
            <p className="project-desc">自建数据集训练轻量模型，结合树莓派与Arduino实现控制的自动垃圾分类桶。</p>
            <div className="project-tags">
              <span>硬件电控</span><span>树莓派</span><span>Arduino</span><span>垃圾分类</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">基于RGB与深度图像融合的电塔机械缺陷检测系统</h3>
              <span className="project-date">2025.07 - 2026.04</span>
            </div>
            <p className="project-desc">融合RGB与MiDaS深度特征，合成像素级缺陷数据集，实现高压电塔机械缺陷的精准识别与定位。</p>
            <div className="project-tags">
              <span>特征融合</span><span>数据合成</span><span>缺陷检测</span><span>发明专利</span>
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
              <div className="row-main">发明专利：《基于RGB与深度图像融合的电塔机械缺陷检测方法》（第三发明人） (2026.5 授权)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>国家级荣誉</h3>
            <div className="award-grid">
              <div>全国大学生英语竞赛 <strong>一等奖</strong> (2024.05)</div>
              <div>全国高校计算机能力挑战赛 <strong>二等奖</strong> (2025.10)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>省级荣誉 <span></span></h3>
            <div className="award-grid">
              <div>安徽省大学生数学建模竞赛 <strong>一等奖</strong> (2025.05)</div>
              <div>安徽省大学生节能减排竞赛 <strong>一等奖</strong> (2025.06)</div>
              <div>安徽省大数据与人工智能竞赛 <strong>二等奖</strong> (2026.05)</div>
			  <div>安徽省大学生统计建模大赛 <strong>二等奖</strong> (2026.07)</div>
              <div>安徽省大学生电子设计大赛 <strong>三等奖</strong> (2025.07)</div>
              <div>安徽省工程实践与创新能力大赛 <strong>三等奖</strong> (2025.08)</div>
              <div>安徽省大学生计算机博弈大赛 <strong>三等奖</strong> (2025.10)</div>
              <div>安徽省高校物联网应用创新大赛 <strong>三等奖</strong> (2025.11)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>校级与奖学金</h3>
            <div className="award-grid">
              <div>合肥工业大学大学生创新大赛 <strong>银奖</strong> (2025.06)</div>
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
                <td>Python（深度学习）、C/C++（嵌入式）、Go（后端）</td>
              </tr>
              <tr>
                <td className="skill-label">AI 框架</td>
                <td>PyTorch、ONNX</td>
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
