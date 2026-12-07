import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App.jsx";
import CampusGallery from "../components/CampusGallery.jsx";
import { CAMPUS_GALLERY_IMAGES } from "../data/galleryImages.js";
import {
  isValidUniversityEmail,
  loginUserPromise,
  createFeedbackPromise,
  ensureSeededStorage,
} from "../services/feedbackService.js";
import { fetchExternalBenchmarks } from "../services/apiService.js";

describe("EduVoice Promise Services & Department Access Control", () => {
  it("validates university emails accurately", () => {
    expect(isValidUniversityEmail("student@university.edu")).toBe(true);
    expect(isValidUniversityEmail("ADMIN@UNIVERSITY.EDU")).toBe(true);
    expect(isValidUniversityEmail("user@gmail.com")).toBe(false);
  });

  it("enforces department match on student login and rejects wrong department or password", async () => {
    ensureSeededStorage();

    // Valid department match succeeds
    const user = await loginUserPromise({
      email: "student@university.edu",
      password: "Student@123",
      department: "B.E CSE",
    });
    expect(user.email).toBe("student@university.edu");
    expect(user.department).toBe("B.E CSE");

    // Wrong department fails
    await expect(
      loginUserPromise({
        email: "student@university.edu",
        password: "Student@123",
        department: "B.E ECE",
      })
    ).rejects.toThrow(/Department mismatch/i);

    // Wrong password fails
    await expect(
      loginUserPromise({
        email: "student@university.edu",
        password: "wrong-password",
        department: "B.E CSE",
      })
    ).rejects.toThrow(/Invalid email or password/i);
  });

  it("restricts feedback creation to student's enrolled department", async () => {
    ensureSeededStorage();
    const cseStudent = {
      id: "usr-student-1",
      role: "student",
      department: "B.E CSE",
    };

    // Trying to submit for another course rejects
    await expect(
      createFeedbackPromise(
        {
          course: "B.E ECE",
          subject: "Digital Electronics",
          teacher: "Dr. Manoj Rana",
          semester: "Semester 3",
          group: "Group 1",
          rating: 5,
          feedback: "Trying to submit outside enrolled course.",
        },
        cseStudent
      )
    ).rejects.toThrow(/Access restricted/i);

    // Submitting for own department succeeds
    const res = await createFeedbackPromise(
      {
        course: "B.E CSE",
        subject: "Front End Engineering",
        teacher: "Dr. Abhishek Singh",
        semester: "Semester 3",
        group: "Group 4",
        rating: 5,
        feedback: "Very helpful hands-on React session with clear explanations.",
      },
      cseStudent
    );

    expect(res.entry.course).toBe("B.E CSE");
    expect(res.entry.status).toBe("Pending");
    expect(res.feedbacks.some((f) => f.id === res.entry.id)).toBe(true);
  });
});

describe("CampusGallery (Images rendered through Array)", () => {
  it("renders all gallery images from the array and filters by category", async () => {
    const user = userEvent.setup();
    render(<CampusGallery />);

    const renderedImgs = screen.getAllByRole("img");
    expect(renderedImgs).toHaveLength(CAMPUS_GALLERY_IMAGES.length);

    const labsTab = screen.getByRole("tab", { name: "Labs" });
    await user.click(labsTab);

    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByText("Hands-on Coding Labs")).toBeInTheDocument();
  });
});

describe("EduVoice Full React App Integration", () => {
  it("locks student portal to enrolled course after login", async () => {
    const user = userEvent.setup();
    render(<App skipSplash />);

    await user.click(screen.getByRole("link", { name: /^Login$/i }));
    await user.click(screen.getByRole("button", { name: /Student Demo/i }));
    await user.click(screen.getByRole("button", { name: /^Login$/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Enrolled Department:/i)).toBeInTheDocument();
        expect(
          screen.getByText(/Step 1 \(B\.E CSE\): Select your subject/i)
        ).toBeInTheDocument();
      },
      { timeout: 2500 }
    );
  });

  it("logs in as Admin and reaches Admin Portal", async () => {
    const user = userEvent.setup();
    render(<App skipSplash />);

    await user.click(screen.getByRole("link", { name: /^Login$/i }));
    await user.click(screen.getByRole("button", { name: /Admin Demo/i }));
    await user.click(screen.getByRole("button", { name: /^Login$/i }));

    await waitFor(
      () => {
        expect(
          screen.getByText(/Quality Overview & Analytics/i)
        ).toBeInTheDocument();
      },
      { timeout: 2500 }
    );
  });

  it("renders Voice Wall and Campus Polls voting + REST directory fetch", async () => {
    const user = userEvent.setup();
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        users: [
          {
            id: 1,
            firstName: "Aarav",
            lastName: "Mehta",
            email: "aarav@peer.edu",
            university: "Tech University",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const peers = await fetchExternalBenchmarks();
    expect(peers).toHaveLength(1);
    expect(peers[0].firstName).toBe("Aarav");

    render(<App skipSplash />);
    await user.click(screen.getByRole("link", { name: /Voice Wall/i }));

    await waitFor(() => {
      expect(screen.getByText(/Propose an Improvement/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole("tab", { name: /Campus Polls/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Which session format helps you learn tough concepts fastest\?/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/What time slot works best for optional doubt-clearing sessions\?/i)
      ).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: /Live Coding \/ Lab Walkthroughs/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/✓ Live Coding \/ Lab Walkthroughs/i)).toBeInTheDocument();
    });
  });

  it("navigates to Course Directory and opens dynamic course detail route", async () => {
    const user = userEvent.setup();
    render(<App skipSplash />);

    await user.click(screen.getByRole("link", { name: /^Courses$/i }));
    await waitFor(() => {
      expect(screen.getByText(/Explore Academic/i)).toBeInTheDocument();
    });

    const detailLinks = screen.getAllByRole("link", { name: /View Details/i });
    await user.click(detailLinks[0]);

    await waitFor(() => {
      expect(
        screen.getByText(/Subjects & Assigned Faculty/i)
      ).toBeInTheDocument();
    });
  });
});
