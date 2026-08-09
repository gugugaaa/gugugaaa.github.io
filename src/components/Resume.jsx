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
                  <span>2024.09 -- 2027.06</span>
                  <span>大二-大三</span>
                </div>
                <div className="education-meta-row">
                  <span>机械工程学院</span>
                  <span>机械工程</span>
                  <span>2023.09 -- 2024.06</span>
                  <span>大一</span>
                </div>
              </div>
            </div>
            <span className="timeline-date">在读</span>
          </div>
          <p className="details">
            GPA：3.59 / 4.3<br/>
            排名：27 / 149（19%）<br/>
            CET-6：643 / CET-4：610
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
            <li>负责视觉和电控开发，和机械、电气等跨专业同学协作</li>
            <li>社团骨干，负责新生培训（45人）与招募（10人），主讲 OpenCV 课程</li>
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
              <h3 className="project-name">多Agent角色扮演、工作流平台</h3>
              <span className="project-date">2025.05 - 2026.05</span>
            </div>
            <p className="project-desc">Go 版多 Agent 工作流与 RP 平台，支持自定义流程、主持调度和 TUI/WebUI。</p>
            <div className="project-tags">
              <span>多Agent</span><span>工作流</span><span>Go</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">化学实验操作打分</h3>
              <span className="project-date">2024.11 - 2025.05</span>
            </div>
            <p className="project-desc">面向透明仪器的检测-关键点-评分流程，结合 LSTM 和 XGBoost 实时打分。</p>
            <div className="project-tags">
              <span>化学实验</span><span>关键点</span><span>评分</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">垃圾分类垃圾桶</h3>
              <span className="project-date">2024.07 - 2025.04</span>
            </div>
            <p className="project-desc">自建数据集和轻量模型驱动的垃圾分类装置，联动树莓派、Arduino 和舵机控制。</p>
            <div className="project-tags">
              <span>垃圾分类</span><span>树莓派</span><span>电控</span>
            </div>
          </div>
          <div className="project-item">
            <div className="project-header">
              <h3 className="project-name">电塔机械缺陷检测</h3>
              <span className="project-date">2025.07 - 2026.04</span>
            </div>
            <p className="project-desc">融合 RGB 与深度特征，合成缺陷样本并实现像素级定位。</p>
            <div className="project-tags">
              <span>缺陷检测</span><span>特征融合</span><span>专利</span>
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
              <div className="row-main">发明专利：《基于RGB与深度图像融合的电塔机械缺陷检测方法》（第三发明人，2026.5 授权）</div>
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
                <td>SOLIDWORKS、Inventor</td>
              </tr>
              <tr>
                <td className="skill-label">英语能力</td>
                <td>CET-6 643 分，能阅读英文文献并进行口语交流</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 自我评价 */}
      <section id="evaluation" className="section fade-in">
        <h2 className="section-title">自我评价</h2>
        <div className="section-content">
          <p className="evaluation">本科期间持续参与科研与竞赛，具备跨专业协作和项目落地能力，能独立完成从算法到部署的完整流程，后续希望继续深耕多模态与深度学习方向。</p>
        </div>
      </section>
      
      <footer>
        <p>&copy; {new Date().getFullYear()} 熊立言. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Resume;
