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
              计算机与信息学院 / 智能科学与技术 / 本科在读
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
            <li>长期参与机器人视觉和电控开发，和机械、材料等跨专业同学合作</li>
            <li>实验室骨干，承担新生招募与培训，主讲 OpenCV 课程；负责财务报销</li>
            <li>“材料科学科研自动化计划”入驻工大学子创客空间 (2025.06)</li>
          </ul>
        </div>
      </section>

      {/* 项目经历 */}
      <section id="projects" className="section fade-in">
        <h2 className="section-title">项目经历</h2>
        <div className="section-content">
          <div className="project-item">
            <h3 className="project-name">智能体工作流框架</h3>
            <p className="project-tags">教育，自动化</p>
          </div>
          <div className="project-item">
            <h3 className="project-name">化学实验操作打分</h3>
            <p className="project-tags">手势，关键点，专利</p>
          </div>
          <div className="project-item">
            <h3 className="project-name">高压电塔机械缺陷检测</h3>
            <p className="project-tags">异常，深度，无人机，专利</p>
          </div>
          <div className="project-item">
            <h3 className="project-name">生活垃圾分类</h3>
            <p className="project-tags">yolo，数据，管道，硬件</p>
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
              <div className="row-main">发明专利：《基于RGB与深度图像融合的电塔机械缺陷检测方法》（实质审查阶段，第三发明人） (2025.11 申请)</div>
            </div>
          </div>

          <div className="subsection">
            <h3>国家级荣誉</h3>
            <ul className="award-list">
              <li>全国大学生英语竞赛 <strong>一等奖</strong> (2024.05)</li>
              <li>全国高校计算机能力挑战赛人工智能赛道 <strong>二等奖</strong> (2025.10)</li>
            </ul>
          </div>

          <div className="subsection">
            <h3>省级荣誉 <span>(均担任队长/第二位)</span></h3>
            <div className="award-grid">
              <div>安徽省大学生数学建模竞赛 <strong>一等奖</strong> (2025.05)</div>
              <div>安徽省大学生节能减排竞赛 <strong>一等奖</strong> (2025.06)</div>
              <div>安徽省大学生电子设计大赛 <strong>三等奖</strong> (2025.07)</div>
              <div>安徽省工程实践与创新能力大赛 <strong>三等奖</strong> (2025.08)</div>
              <div>安徽省大学生计算机博弈大赛 <strong>三等奖</strong> (2025.10)</div>
              <div>安徽省大数据与人工智能应用竞赛 <strong>三等奖</strong> (2025.11)</div>
              <div>安徽省高校物联网应用创新大赛 <strong>三等奖</strong> (2025.11)</div>
              <div>安徽省大学生化学实验创新设计竞赛 <strong>三等奖</strong> (2025.04)</div>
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
          <p className="evaluation">本科期间积极参与科研与学科竞赛，多次担任项目负责人与团队队长，从机械转专业到AI，擅长跨专业协作。技术栈覆盖深度学习、嵌入式开发与 Web 全栈，能独立完成从算法设计到系统部署的完整流程。希望进一步深耕计算机视觉和深度学习方向。</p>
        </div>
      </section>
      
      <footer>
        <p>&copy; {new Date().getFullYear()} 熊立言. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Resume;
